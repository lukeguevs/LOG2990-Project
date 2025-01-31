import { Game, GameDocument, gameSchema } from '@app/model/database/game';
import { BoardCellDto } from '@app/model/dto/boardcell.dto';
import { GameDto } from '@app/model/dto/game.dto';
import { BoardService } from '@app/services/game/game.service';
import { Logger } from '@nestjs/common';
import { getConnectionToken, getModelToken, MongooseModule } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, Model } from 'mongoose';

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
        const game = getFakeGame(10,'CTF');
        await boardModel.create(game);
        expect((await service.getAllGames()).length).toBeGreaterThan(0);
    });

    it('getGameById() return game with the specified _id', async () => {
        const game = getFakeGame(10, 'CTF');
        const savedGame = await boardModel.create(game);
        expect(await service.getGameById(savedGame._id)).toEqual(expect.objectContaining(game));
    });

    it('getGameById() should fail if game does not exist', async () => {
        const game = getFakeGame(10,'CTF');
        await expect(service.getGameById(game.name)).rejects.toBeTruthy();
    });


    const getFakeGame = (gridSize: number, gameMode: string): GameDto => {
        const tileTypes = ['TuileDeBase', 'Glace', 'Eau']; 
        const board: BoardCellDto[][] = Array.from({ length: gridSize }, () =>
            Array.from({ length: gridSize }, () => ({
                tile: { name: tileTypes[Math.floor(Math.random() * tileTypes.length)] },
                item: { name: '' },
            }))
        );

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
    }

    const addTileToGame = (game: GameDto, row: number, col: number, tileName: string, itemName?: string): GameDto => {
        if (!game || !game.board) {
            throw new Error('Invalid game object');
        }

        if (row < 0 || row >= game.gridSize || col < 0 || col >= game.gridSize) {
            throw new Error('Position out of bounds');
        }

        game.board[row][col] = {
            tile: { name: tileName },
            ...(itemName ? { item: { name: itemName } } : {}),
        };

        return game;
    }

    const BASE_36 = 36;
    const getRandomString = (): string => (Math.random() + 1).toString(BASE_36).substring(2);


});
