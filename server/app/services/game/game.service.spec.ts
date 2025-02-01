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
        const game = getFakeGame('CTF');
        await boardModel.create(game);
        expect((await service.getAllGames()).length).toBeGreaterThan(0);
    });

    it('getGameById() return game with the specified _id', async () => {
        const game = getFakeGame('CTF');
        const savedGame = await boardModel.create(game);
        expect(await service.getGameById(savedGame._id)).toEqual(expect.objectContaining(game));
    });

    it('validateAndSaveGame should succeed if game is valid', async () => {
        const game = getFakeGame('Classic');
        await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
    });

    it('validateAndSaveGame should fail if door is placed on edge of map', async () => {
        const game = getFakeGame('Classic');
        addTileToGame(game, '0', '4', 'Porte');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should succeed if flag is placed in CTF mode', async () => {
        const game = getFakeGame('CTF');
        addTileToGame(game, '0', '4', 'TuileDeBase','flag');
        await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
    });

    it('validateAndSaveGame should fail if flag is not placed in CTF mode', async () => {
        const game = getFakeGame('CTF');
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    

    it('validateAndSaveGame should fail if door is not placed the right way', async () => {
        const game = getFakeGame('Classic');
        addTileToGame(game, '1', '4', 'Porte');
        addTileToGame(game, '0', '4', 'Mur');
        addTileToGame(game,'2','4','Glace');
        
        await expect(service.validateAndSaveGame(game)).rejects.toBeTruthy();
    });

    it('validateAndSaveGame should succeed if door is placed the right way', async () => {
        let game = getFakeGame('Classic');
        game = addTileToGame(game, '1', '4', 'Porte');
        game = addTileToGame(game, '0', '4', 'Mur');
        game = addTileToGame(game,'2','4','Mur');
        console.log("game:", game);
        await expect(service.validateAndSaveGame(game)).resolves.toBeTruthy();
    });


    const getFakeGame = (gameMode: string): GameDto => {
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
    const getRandomString = (): string => (Math.random() + 1).toString(BASE_36).substring(2);
});
