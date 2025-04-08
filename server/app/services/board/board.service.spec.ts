import { Game, GameDocument, gameSchema } from '@app/model/database/game';
import {
    addTileToGame,
    getValidFakeGame,
    POSITION_2,
    POSITION_3,
    POSITION_4,
    POSITION_5,
    POSITION_6,
    TILE_PERCENTAGE,
} from '@app/services/board/board-service-constants';
import { BoardService } from '@app/services/board/board.service';
import { FAKE_ID } from '@common/constants.spec';
import { GameModes, GameSizes, ItemTypes, TileTypes } from '@common/enums';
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
    const mockLogger = {
        log: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
    };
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
            providers: [BoardService, { provide: Logger, useValue: mockLogger }],
        }).compile();

        service = module.get<BoardService>(BoardService);
        boardModel = module.get<Model<GameDocument>>(getModelToken(Game.name));
        connection = await module.get(getConnectionToken());
    });

    afterEach(async () => {
        jest.restoreAllMocks();
        if (boardModel) {
            await boardModel.deleteMany({});
        }
    });

    afterAll(async () => {
        if (connection) {
            await connection.close();
        }
        await mongoServer.stop({ doCleanup: true });
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
        expect(boardModel).toBeDefined();
    });

    it('getAllGames() return all games in database', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        const savedGame = new boardModel(game);
        await savedGame.save();
        expect((await service.getAllGames()).length).toBeGreaterThan(0);
    });

    it('getAllGames() throws an exception when no games exist', async () => {
        await expect(service.getAllGames()).rejects.toBeTruthy();
    });

    it('getGameById() returns a game with the specified _id', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);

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
        const game = getValidFakeGame(GameModes.CLASSIC);
        const savedGame = await boardModel.create(game);

        jest.spyOn(boardModel, 'findById').mockResolvedValue(savedGame);
        jest.spyOn(boardModel, 'deleteOne').mockResolvedValue({ deletedCount: 1 } as DeleteResult);

        await expect(service.deleteGameById(savedGame._id)).resolves.toBeUndefined();
    });

    it('deleteGameById() throws an exception when game does not exist', async () => {
        jest.spyOn(boardModel, 'findById').mockResolvedValue(null);

        await expect(service.deleteGameById(FAKE_ID)).rejects.toThrow('Le jeu est introuvable');
    });

    it('toggleGameVisibility() toggles visibility when game exists', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        game.isHidden = false;
        const savedGame = await boardModel.create(game);

        jest.spyOn(boardModel, 'findById').mockResolvedValue(savedGame);
        jest.spyOn(savedGame, 'save').mockResolvedValue(savedGame);

        const updatedGame = await service.toggleGameVisibility(savedGame._id);
        expect(updatedGame.isHidden).toBe(true);
    });

    it('toggleGameVisibility() throws an exception when game does not exist', async () => {
        jest.spyOn(boardModel, 'findById').mockResolvedValue(null);

        await expect(service.toggleGameVisibility(FAKE_ID)).rejects.toThrow('Le jeu est introuvable');
    });

    it('validateAndSaveGame should succeed if map is valid', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
    });

    it('validateAndSaveGame should succeed if flag is placed in CTF mode', async () => {
        const game = getValidFakeGame(GameModes.CTF);
        addTileToGame(game, { position: { x: 0, y: POSITION_4 }, tile: TileTypes.DEFAULT, item: { name: ItemTypes.FLAG } });
        await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
    });

    it('validateAndSaveGame should fail if flag is not placed in CTF mode', async () => {
        const game = getValidFakeGame(GameModes.CTF);
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    describe('Door Placement Tests', () => {
        it('validateAndSaveGame should fail if door is placed on edge of map', async () => {
            const game = getValidFakeGame(GameModes.CLASSIC);
            addTileToGame(game, { position: { x: 0, y: POSITION_4 }, tile: TileTypes.DOOR });
            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });

        it('should fail for a door at the top-right corner (0, gridSize-1)', async () => {
            const game = getValidFakeGame(GameModes.CLASSIC);
            const gridSize = game.gridSize;
            addTileToGame(game, { position: { x: 0, y: gridSize - 1 }, tile: TileTypes.DOOR });
            addTileToGame(game, { position: { x: 0, y: gridSize - POSITION_2 }, tile: TileTypes.WALL });
            addTileToGame(game, { position: { x: 1, y: gridSize - 1 }, tile: TileTypes.WALL });

            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });

        it('should return false for an invalid gridSize', async () => {
            const game = getValidFakeGame(GameModes.CLASSIC);
            game.gridSize += 1;
            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });

        it('should return false if door has walls around it and terrain tiles adjacent', async () => {
            const game = getValidFakeGame(GameModes.CLASSIC);
            addTileToGame(game, { tile: TileTypes.DOOR, position: { x: 1, y: 0 } });
            addTileToGame(game, { tile: TileTypes.WALL, position: { x: 1, y: 1 } });
            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });

        it('should return false for a door at the bottom-right corner (gridSize-1, gridSize-1)', async () => {
            const game = getValidFakeGame(GameModes.CLASSIC);
            const gridSize = game.gridSize;
            addTileToGame(game, { position: { x: gridSize - 1, y: gridSize - 1 }, tile: TileTypes.DOOR });
            addTileToGame(game, { position: { x: gridSize - POSITION_2, y: gridSize - 1 }, tile: TileTypes.WALL });
            addTileToGame(game, { position: { x: gridSize - 1, y: gridSize - POSITION_2 }, tile: TileTypes.WALL });

            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });

        it('should return false if door is placed on the top edge with non-wall tiles around', async () => {
            const game = getValidFakeGame(GameModes.CLASSIC);
            addTileToGame(game, { position: { x: 0, y: POSITION_4 }, tile: TileTypes.DOOR });
            addTileToGame(game, { position: { x: 0, y: POSITION_3 }, tile: TileTypes.ICE });
            addTileToGame(game, { position: { x: 1, y: POSITION_4 }, tile: TileTypes.WALL });

            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });

        it('should return false if door is placed on the left edge', async () => {
            const game = getValidFakeGame(GameModes.CLASSIC);
            addTileToGame(game, { position: { x: 0, y: 0 }, tile: TileTypes.DOOR });
            addTileToGame(game, { position: { x: 0, y: POSITION_5 }, tile: TileTypes.DEFAULT, item: { name: ItemTypes.STARTING_POINT } });
            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });

        it('validateAndSaveGame should succeed if door is placed vertically the right way', async () => {
            let game = getValidFakeGame(GameModes.CLASSIC);
            game = addTileToGame(game, { position: { x: 1, y: POSITION_4 }, tile: TileTypes.DOOR });
            game = addTileToGame(game, { position: { x: 0, y: POSITION_4 }, tile: TileTypes.WALL });
            game = addTileToGame(game, { position: { x: POSITION_2, y: POSITION_4 }, tile: TileTypes.WALL });

            await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
        });

        it('validateAndSaveGame should fail if door is placed vertically with POSITION_3 walls around it', async () => {
            let game = getValidFakeGame(GameModes.CLASSIC);
            game = addTileToGame(game, { position: { x: 1, y: POSITION_4 }, tile: TileTypes.DOOR });
            game = addTileToGame(game, { position: { x: 0, y: POSITION_4 }, tile: TileTypes.WALL });
            game = addTileToGame(game, { position: { x: POSITION_2, y: POSITION_4 }, tile: TileTypes.WALL });
            game = addTileToGame(game, { position: { x: 1, y: POSITION_3 }, tile: TileTypes.WALL });

            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });

        it('validateAndSaveGame should fail if door is placed horizontally with POSITION_3 walls around it', async () => {
            let game = getValidFakeGame(GameModes.CLASSIC);
            game = addTileToGame(game, { position: { x: 1, y: POSITION_4 }, tile: TileTypes.DOOR });
            game = addTileToGame(game, { position: { x: 0, y: POSITION_4 }, tile: TileTypes.WALL });
            game = addTileToGame(game, { position: { x: 1, y: POSITION_5 }, tile: TileTypes.WALL });
            game = addTileToGame(game, { position: { x: 1, y: POSITION_3 }, tile: TileTypes.WALL });
            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });

        it('validateAndSaveGame should succeed if door is placed horizontally the right way', async () => {
            let game = getValidFakeGame(GameModes.CLASSIC);
            game = addTileToGame(game, { position: { x: 1, y: POSITION_4 }, tile: TileTypes.DOOR });
            game = addTileToGame(game, { position: { x: 1, y: POSITION_5 }, tile: TileTypes.WALL });
            game = addTileToGame(game, { position: { x: 1, y: POSITION_3 }, tile: TileTypes.WALL });
            await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
        });

        it('should return false for a door at the top-left corner (0, 0)', async () => {
            const game = getValidFakeGame(GameModes.CLASSIC);
            addTileToGame(game, { position: { x: 0, y: 0 }, tile: TileTypes.DOOR });
            addTileToGame(game, { position: { x: 0, y: 1 }, tile: TileTypes.WALL });
            addTileToGame(game, { position: { x: 1, y: 0 }, tile: TileTypes.WALL });
            addTileToGame(game, { position: { x: 0, y: POSITION_5 }, tile: TileTypes.DEFAULT, item: { name: ItemTypes.STARTING_POINT } });
            addTileToGame(game, { position: { x: 0, y: POSITION_4 }, tile: TileTypes.DEFAULT, item: { name: ItemTypes.STARTING_POINT } });

            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });

        it('should fail for invalid grid size (1x1)', async () => {
            const game = getValidFakeGame(GameModes.CLASSIC);
            game.gridSize = 1;
            addTileToGame(game, { position: { x: 0, y: 0 }, tile: TileTypes.DOOR });
            await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
        });
    });

    it('validateAndSaveGame should fail if not all the terrains are available', async () => {
        let game = getValidFakeGame(GameModes.CLASSIC);
        game = addTileToGame(game, { position: { x: 0, y: POSITION_5 }, tile: TileTypes.ICE });
        game = addTileToGame(game, { position: { x: 0, y: POSITION_4 }, tile: TileTypes.WALL });
        game = addTileToGame(game, { position: { x: 0, y: POSITION_6 }, tile: TileTypes.WALL });
        game = addTileToGame(game, { position: { x: 1, y: POSITION_5 }, tile: TileTypes.WALL });

        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if less than 50% of the map are terrain tiles', async () => {
        let game = getValidFakeGame(GameModes.CLASSIC);

        const totalTiles = GameSizes.SMALL * GameSizes.SMALL;
        const murTilesNeeded = Math.ceil(totalTiles * TILE_PERCENTAGE);

        let count = 0;
        for (let row = 0; row < GameSizes.SMALL; row++) {
            for (let col = 0; col < GameSizes.SMALL; col++) {
                if (count >= murTilesNeeded) break;
                game = addTileToGame(game, { position: { x: row, y: col }, tile: TileTypes.WALL });
                count++;
            }
            if (count >= murTilesNeeded) break;
        }
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if not all items have been placed', async () => {
        let game = getValidFakeGame(GameModes.CLASSIC);
        game = addTileToGame(game, { position: { x: 0, y: POSITION_2 }, tile: TileTypes.ICE });
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if too many items have been placed', async () => {
        let game = getValidFakeGame(GameModes.CLASSIC);
        game = addTileToGame(game, { position: { x: 0, y: POSITION_5 }, tile: TileTypes.ICE, item: { name: 'sword' } });
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if too many StartingPoints have been placed', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        addTileToGame(game, { position: { x: 0, y: POSITION_4 }, tile: TileTypes.DEFAULT, item: { name: ItemTypes.STARTING_POINT } });
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if not all StartingPoints have been placed', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        addTileToGame(game, { position: { x: 0, y: 0 }, tile: TileTypes.DEFAULT });
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if an item is placed on a WALL tile', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        addTileToGame(game, { position: { x: 0, y: POSITION_5 }, tile: TileTypes.WALL, item: { name: 'sword' } });
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should fail if same name is used for two games', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        const game2 = game;
        await boardModel.create(game);
        await expect(service.validateAndSaveGame(game2)).rejects.toBeTruthy();
    });

    it('modifyGame should succeed if a game is updated with a valid game', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        const updatedGame = game;
        const savedGame = await boardModel.create(game);
        await expect(service.modifyGame(savedGame._id, updatedGame)).resolves.toBeTruthy();
    });
    it('modifyGame should fail if validation errors are returned', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        const updatedGame = addTileToGame(game, { position: { x: 0, y: 0 }, tile: TileTypes.ICE });
        const savedGame = await boardModel.create(game);

        jest.spyOn(service, 'validateGameMapFromFrontend').mockResolvedValue(['Pas tous les points de departs ont ete placees']);

        await expect(service.modifyGame(savedGame._id, updatedGame)).rejects.toThrowError(
            new HttpException(['Pas tous les points de departs ont ete placees'], HttpStatus.BAD_REQUEST),
        );
    });

    it('validateAndSaveGame should throw an HttpException on failure', async () => {
        jest.spyOn(boardModel.prototype, 'save').mockRejectedValue(new Error('Database connection error'));
        await expect(service.validateAndSaveGame(getValidFakeGame(GameModes.CLASSIC))).rejects.toThrow(
            new HttpException('Erreur lors de la sauvegarde du jeu', HttpStatus.INTERNAL_SERVER_ERROR),
        );
    });

    it('modifyGame should fail if a game is updated with a non-valid game', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        const updatedGame = addTileToGame(game, { position: { x: 0, y: 0 }, tile: TileTypes.ICE });
        const savedGame = await boardModel.create(game);
        await expect(service.modifyGame(savedGame._id, updatedGame)).rejects.toBeTruthy();
    });

    it('should save a new game if the game is not found (i.e., deleted)', async () => {
        const updatedGame = getValidFakeGame(GameModes.CLASSIC);

        jest.spyOn(boardModel, 'findOneAndUpdate').mockResolvedValue(null);
        const saveMock = jest.spyOn(boardModel.prototype, 'save').mockResolvedValue(updatedGame);

        await service.modifyGame(FAKE_ID, updatedGame);

        expect(saveMock).toHaveBeenCalled();
    });

    it('should throw HttpException when database update fails', async () => {
        const game = getValidFakeGame(GameModes.CLASSIC);
        await expect(service.modifyGame(FAKE_ID, game)).rejects.toThrow(
            new HttpException('Erreur lors de la modification du jeu.', HttpStatus.INTERNAL_SERVER_ERROR),
        );
    });
});
