import { Game, GameDocument, gameSchema } from '@app/model/database/game';
import { GameDto } from '@app/model/dto/game.dto';
import { BoardService } from '@app/services/game/game.service';
import { BoardCell, FAKE_ID, ItemTypes, SMALL_GRID_SIZE, TileTypes } from '@common/constants';
import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { getConnectionToken, getModelToken, MongooseModule } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, DeleteResult, Model } from 'mongoose';

describe('BoardServiceEndToEnd', () => {
    let service: BoardService;
    let boardModel: Model<GameDocument>;
    let mongoServer: MongoMemoryServer;
    let connection: Connection;

    beforeAll(async () => {
        mongoServer = await MongoMemoryServer.create();
        const module = await Test.createTestingModule({
            imports: [
                MongooseModule.forRootAsync({
                    useFactory: () => ({
                        uri: mongoServer.getUri(),
                    }),
                }),
                MongooseModule.forFeature([{ name: Game.name, schema: gameSchema }]),
            ],
            providers: [BoardService, Logger],
        }).compile();

        service = module.get<BoardService>(BoardService);
        boardModel = module.get<Model<GameDocument>>(getModelToken(Game.name));
        connection = await module.get(getConnectionToken());
    });

    afterEach(async () => {
        jest.restoreAllMocks();
        await boardModel.deleteMany({});
    });

    afterAll(async () => {
        await connection.close();
        await mongoServer.stop({ doCleanup: true });
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
        expect(boardModel).toBeDefined();
    });

    it('getAllGames() return all games in database', async () => {
        const game = getValidFakeGame('Classic');
        const savedGame = new boardModel(game);
        await savedGame.save();
        expect((await service.getAllGames()).length).toBeGreaterThan(0);
    });

    it('getAllGames() throws an exception when no games exist', async () => {
        await expect(service.getAllGames()).rejects.toBeTruthy();
    });

    it('getGameById() returns a game with the specified _id', async () => {
        const game = getValidFakeGame('Classic');

        const savedGame = new boardModel(game);
        await savedGame.save();

        const result = await service.getGameById(savedGame._id.toString());
        expect(result).toEqual(expect.objectContaining(game));
    });

    it('getGameById should throw an HttpException when game is not found', async () => {
        jest.spyOn(boardModel, 'findById').mockResolvedValue(null);
        await expect(service.getGameById(FAKE_ID)).rejects.toThrow(new HttpException('Le jeu est introuvable', HttpStatus.NOT_FOUND));
    });

    it('deleteGameById() deletes a game when it exists', async () => {
        const game = getValidFakeGame('Classic');
        const savedGame = await boardModel.create(game);

        jest.spyOn(boardModel, 'findById').mockResolvedValue(savedGame);
        jest.spyOn(boardModel, 'deleteOne').mockResolvedValue({ deletedCount: 1 } as DeleteResult);

        await expect(service.deleteGameById(savedGame._id)).resolves.toBeUndefined();
    });

    it('deleteGameById() throws an exception when game does not exist', async () => {
        jest.spyOn(boardModel, 'findById').mockResolvedValue(null);

        await expect(service.deleteGameById('123')).rejects.toThrow('Le jeu est introuvable');
    });

    it('toggleGameVisibility() toggles visibility when game exists', async () => {
        const game = getValidFakeGame('Classic');
        game.isHidden = false;
        const savedGame = await boardModel.create(game);

        jest.spyOn(boardModel, 'findById').mockResolvedValue(savedGame);
        jest.spyOn(savedGame, 'save').mockResolvedValue(savedGame);

        const updatedGame = await service.toggleGameVisibility(savedGame._id);
        expect(updatedGame.isHidden).toBe(true);
    });

    it('toggleGameVisibility() throws an exception when game does not exist', async () => {
        jest.spyOn(boardModel, 'findById').mockResolvedValue(null);

        await expect(service.toggleGameVisibility('123')).rejects.toThrow('Le jeu est introuvable');
    });

    it('validateAndSaveGame should succeed if map is valid', async () => {
        const game = getValidFakeGame('Classic');
        await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
    });

    it('validateAndSaveGame should succeed if flag is placed in CTF mode', async () => {
        const game = getValidFakeGame('CTF');
        addTileToGame(game, '0', '4', TileTypes.DEFAULT, 'flag');
        await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
    });

    it('validateAndSaveGame should fail if flag is not placed in CTF mode', async () => {
        const game = getValidFakeGame('CTF');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if door is placed on edge of map', async () => {
        const game = getValidFakeGame('Classic');
        addTileToGame(game, '0', '4', TileTypes.DOOR);
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if door is not placed the right way', async () => {
        const game = getValidFakeGame('Classic');
        addTileToGame(game, '1', '4', TileTypes.DOOR);
        addTileToGame(game, '0', '4', TileTypes.WALL);
        addTileToGame(game, '2', '4', TileTypes.ICE);

        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should succeed if door is placed the right way', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '1', '4', TileTypes.DOOR);
        game = addTileToGame(game, '0', '4', TileTypes.WALL);
        game = addTileToGame(game, '2', '4', TileTypes.WALL);
        await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
    });

    it('validateAndSaveGame should fail if not all the terrains are available', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '5', TileTypes.ICE);
        game = addTileToGame(game, '0', '4', TileTypes.WALL);
        game = addTileToGame(game, '0', '6', TileTypes.WALL);
        game = addTileToGame(game, '1', '5', TileTypes.WALL);
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if less than 50% of the map are terrain tiles', async () => {
        let game = getValidFakeGame('Classic');

        const totalTiles = SMALL_GRID_SIZE * SMALL_GRID_SIZE;
        const murTilesNeeded = Math.ceil(totalTiles * TILE_PERCENTAGE);

        let count = 0;
        for (let row = 0; row < SMALL_GRID_SIZE; row++) {
            for (let col = 0; col < SMALL_GRID_SIZE; col++) {
                if (count >= murTilesNeeded) break;
                game = addTileToGame(game, row.toString(), col.toString(), TileTypes.WALL);
                count++;
            }
            if (count >= murTilesNeeded) break;
        }
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if not all items have been placed', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '2', TileTypes.ICE, '');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if too many items have been placed', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '4', TileTypes.ICE, 'sword');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if too many StartingPoints have been placed', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '4', TileTypes.ICE, ItemTypes.STARTING_POINT);
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if not all StartingPoints have been placed', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '0', TileTypes.ICE, '');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if an item is placed on a WALL tile', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '5', TileTypes.WALL, 'sword');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if same name is used for two games', async () => {
        const game = getValidFakeGame('Classic');
        const game2 = game;
        await boardModel.create(game);
        await expect(service.validateAndSaveGame(game2)).rejects.toBeTruthy();
    });

    it('modifyGame should succeed if a game is updated with a valid game', async () => {
        const game = getValidFakeGame('Classic');
        const updatedGame = game;
        const savedGame = await boardModel.create(game);
        await expect(service.modifyGame(savedGame._id, updatedGame)).resolves.toBeTruthy();
    });
    it('modifyGame should fail if validation errors are returned', async () => {
        const game = getValidFakeGame('Classic');
        const updatedGame = addTileToGame(game, '0', '0', TileTypes.ICE, '');
        const savedGame = await boardModel.create(game);

        jest.spyOn(service, 'validateGameMapFromFrontend').mockResolvedValue(['Pas tous les points de departs ont ete placees']);

        await expect(service.modifyGame(savedGame._id, updatedGame)).rejects.toThrowError(
            new HttpException(['Pas tous les points de departs ont ete placees'], HttpStatus.BAD_REQUEST),
        );
    });

    it('validateAndSaveGame should throw an HttpException on failure', async () => {
        jest.spyOn(boardModel.prototype, 'save').mockRejectedValue(new Error('Database connection error'));
        await expect(service.validateAndSaveGame(getValidFakeGame('Classic'))).rejects.toThrow(
            new HttpException('Erreur lors de la sauvegarde du jeu', HttpStatus.INTERNAL_SERVER_ERROR),
        );
    });

    it('modifyGame should fail if a game is updated with a non-valid game', async () => {
        const game = getValidFakeGame('Classic');
        const updatedGame = addTileToGame(game, '0', '0', TileTypes.ICE, '');
        const savedGame = await boardModel.create(game);
        await expect(service.modifyGame(savedGame._id, updatedGame)).rejects.toBeTruthy();
    });

    // it('modifyGame should fail if a non-existent game is updated with a valid game', async () => {
    //     const game = getValidFakeGame('Classic');
    //     const savedGame = await boardModel.create(game);
    //     jest.spyOn(service.gameModel, 'findOneAndUpdate').mockResolvedValue(null);

    //     await expect(service.modifyGame(savedGame._id, savedGame)).rejects.toThrowError(
    //         new HttpException('Erreur lors de la modification du jeu.', HttpStatus.INTERNAL_SERVER_ERROR),
    //     );
    // });

    it('should set lastModified when creating a new game', async () => {
        const game = getValidFakeGame('Classic');
        const savedGame = await boardModel.create(game);
        expect(savedGame.lastModified).toBeDefined();
        expect(new Date(savedGame.lastModified).getTime()).toBeLessThanOrEqual(Date.now());
    });

    it('should save a new game if the game is not found (i.e., deleted)', async () => {
        const updatedGame = getValidFakeGame('Classic');

        jest.spyOn(boardModel, 'findOneAndUpdate').mockResolvedValue(null);
        const saveMock = jest.spyOn(boardModel.prototype, 'save').mockResolvedValue(updatedGame);

        await service.modifyGame(FAKE_ID, updatedGame);

        expect(saveMock).toHaveBeenCalled();
    });

    const getValidFakeGame = (gameMode: string): GameDto => {
        const gridSize = 10;
        const board: BoardCell[][] = Array.from({ length: gridSize }, () =>
            Array.from({ length: gridSize }, () => ({
                tile: TileTypes.DEFAULT,
                item: { name: '', description: '' },
            })),
        );
        board[0][0].item.name = ItemTypes.STARTING_POINT;
        board[0][1].item.name = ItemTypes.STARTING_POINT;
        board[0][2].item.name = 'Sword';
        board[0][3].item.name = 'Potion';

        return {
            name: getRandomString(),
            description: getRandomString(),
            gameMode,
            isHidden: false,
            gridSize,
            imagePayload: getRandomString(),
            lastModified: new Date().toISOString(),
            board,
        };
    };

    const addTileToGame = (game: GameDto, row: string, col: string, tileName: TileTypes, itemName?: string): GameDto => {
        const rowNumber = Number(row);
        const colNumber = Number(col);
        if (!game || !game.board) {
            throw new Error('Invalid game object');
        }

        if (rowNumber < 0 || rowNumber >= game.gridSize || colNumber < 0 || colNumber >= game.gridSize) {
            throw new Error('Position out of bounds');
        }

        game.board[rowNumber][colNumber] = {
            tile: tileName,
            ...(itemName ? { item: { name: itemName, description: '' } } : { item: { name: '', description: '' } }),
        };

        return game;
    };

    const BASE_36 = 36;
    const TILE_PERCENTAGE = 0.51;
    const getRandomString = (): string => (Math.random() + 1).toString(BASE_36).substring(2);
});
