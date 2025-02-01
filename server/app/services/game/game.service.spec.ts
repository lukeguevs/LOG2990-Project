import { Game, GameDocument, gameSchema } from '@app/model/database/game';
import { BoardCellDto } from '@app/model/dto/boardcell.dto';
import { GameDto } from '@app/model/dto/game.dto';
import { BoardService } from '@app/services/game/game.service';
import { FAKE_ID, SMALL_GRID_SIZE } from '@common/game.data.mock';
import { Logger } from '@nestjs/common';
import { getConnectionToken, getModelToken, MongooseModule } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, DeleteResult, Model } from 'mongoose';

describe('CourseServiceEndToEnd', () => {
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
        const game = getValidFakeGame('CTF');
        await boardModel.create(game);
        expect((await service.getAllGames()).length).toBeGreaterThan(0);
    });

    it('getAllGames() throws an exception when no games exist', async () => {
        await expect(service.getAllGames()).rejects.toBeTruthy();
    });

    it('getGameById() return game with the specified _id', async () => {
        const game = getValidFakeGame('CTF');
        const savedGame = await boardModel.create(game);
        expect(await service.getGameById(savedGame._id)).toEqual(expect.objectContaining(game));
    });

    it('getGameById() throws an exception when game is not found', async () => {
        await expect(service.getGameById(FAKE_ID)).rejects.toBeTruthy();
    });

    it('deleteGameById() deletes a game when it exists', async () => {
        const game = getValidFakeGame('CTF');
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
        const game = getValidFakeGame('CTF');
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
        addTileToGame(game, '0', '4', 'TuileDeBase', 'flag');
        await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
    });

    it('validateAndSaveGame should fail if flag is not placed in CTF mode', async () => {
        const game = getValidFakeGame('CTF');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if door is placed on edge of map', async () => {
        const game = getValidFakeGame('Classic');
        addTileToGame(game, '0', '4', 'Porte');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if door is not placed the right way', async () => {
        const game = getValidFakeGame('Classic');
        addTileToGame(game, '1', '4', 'Porte');
        addTileToGame(game, '0', '4', 'Mur');
        addTileToGame(game, '2', '4', 'Glace');

        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should succeed if door is placed the right way', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '1', '4', 'Porte');
        game = addTileToGame(game, '0', '4', 'Mur');
        game = addTileToGame(game, '2', '4', 'Mur');
        await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
    });

    it('validateAndSaveGame should fail if not all the terrains are available', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '5', 'Glace');
        game = addTileToGame(game, '0', '4', 'Mur');
        game = addTileToGame(game, '0', '6', 'Mur');
        game = addTileToGame(game, '1', '5', 'Mur');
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
                game = addTileToGame(game, row.toString(), col.toString(), 'Mur');
                count++;
            }
            if (count >= murTilesNeeded) break;
        }
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if not all items have been placed', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '2', 'Glace', '');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if too many items have been placed', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '4', 'Glace', 'sword');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if too many StartingPoints have been placed', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '4', 'Glace', 'StartingPoint');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if not all StartingPoints have been placed', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '0', 'Glace', '');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if item is placed on a Wall Tile', async () => {
        let game = getValidFakeGame('Classic');
        game = addTileToGame(game, '0', '5', 'Wall', 'sword');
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
        const game2 = game;
        const savedGame = await boardModel.create(game);
        await expect(service.modifyGame(savedGame._id, game2)).resolves.toBeTruthy();
    });

    it('modifyGame should succeed if a game is updated with a valid game', async () => {
        const game = getValidFakeGame('Classic');
        const updatedGame = game;
        const savedGame = await boardModel.create(game);
        await expect(service.modifyGame(savedGame._id, updatedGame)).resolves.toBeTruthy();
    });

    it('modifyGame should fail if a game is updated with a non-valid game', async () => {
        const game = getValidFakeGame('Classic');
        const updatedGame = addTileToGame(game, '0', '0', 'Glace', '');
        const savedGame = await boardModel.create(game);
        await expect(service.modifyGame(savedGame._id, updatedGame)).rejects.toBeTruthy();
    });

    it('modifyGame should fail if a non-existant game is updated with a game', async () => {
        const game = getValidFakeGame('Classic');
        const updatedGame = addTileToGame(game, '0', '0', 'Glace', '');
        await expect(service.modifyGame(FAKE_ID, updatedGame)).rejects.toBeTruthy();
    });

    const getValidFakeGame = (gameMode: string): GameDto => {
        const gridSize = 10;
        const board: BoardCellDto[][] = Array.from({ length: gridSize }, () =>
            Array.from({ length: gridSize }, () => ({
                tile: { name: 'TuileDeBase' },
                item: { name: '' },
            })),
        );
        board[0][0].item.name = 'StartingPoint';
        board[0][1].item.name = 'StartingPoint';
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

    const addTileToGame = (game: GameDto, row: string, col: string, tileName: string, itemName?: string): GameDto => {
        const rowNumber = Number(row);
        const colNumber = Number(col);
        if (!game || !game.board) {
            throw new Error('Invalid game object');
        }

        if (rowNumber < 0 || rowNumber >= game.gridSize || colNumber < 0 || colNumber >= game.gridSize) {
            throw new Error('Position out of bounds');
        }

        game.board[rowNumber][colNumber] = {
            tile: { name: tileName },
            ...(itemName ? { item: { name: itemName } } : { item: { name: '' } }),
        };

        return game;
    };

    const BASE_36 = 36;
    const TILE_PERCENTAGE = 0.51;
    const getRandomString = (): string => (Math.random() + 1).toString(BASE_36).substring(2);
});
