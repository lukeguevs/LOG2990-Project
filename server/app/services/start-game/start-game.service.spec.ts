import { Logger } from '@nestjs/common';
import { MOCK_ROOM_ID, MOCK_ROOMS } from '@app/constants/test-consts';
import { BoardService } from '@app/services/board/board.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { GAME_DATA } from '@common/constants.spec';
import { ItemTypes, TileTypes } from '@common/enums';
import { Test, TestingModule } from '@nestjs/testing';
import { StartGameService } from './start-game.service';

describe('StartGameService', () => {
    let service: StartGameService;
    let gameRoom: GameRoomService;
    let boardService: BoardService;

    beforeEach(async () => {
        gameRoom = {
            rooms: MOCK_ROOMS,
            setStartingPoints: jest.fn(),
        } as unknown as GameRoomService;

        boardService = {
            getGameById: jest.fn(),
        } as unknown as BoardService;

        const loggerMock = {
            log: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
            verbose: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                StartGameService,
                { provide: GameRoomService, useValue: gameRoom },
                { provide: BoardService, useValue: boardService },
                { provide: Logger, useValue: loggerMock },
            ],
        }).compile();

        service = module.get<StartGameService>(StartGameService);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should retrieve game correctly', async () => {
        const game = GAME_DATA;
        boardService.getGameById = jest.fn().mockResolvedValue(game);

        const result = await service.getGame(MOCK_ROOM_ID);
        expect(result).toEqual(game);
    });

    it('should place players on starting points and remove unused ones', async () => {
        const game = { ...GAME_DATA };
        game.board = [
            [
                { tile: TileTypes.DEFAULT, item: { name: ItemTypes.STARTING_POINT, description: 'hello' } },
                { tile: TileTypes.DEFAULT, item: { name: ItemTypes.STARTING_POINT, description: 'hello' } },
                { tile: TileTypes.DEFAULT, item: { name: ItemTypes.STARTING_POINT, description: 'hello' } },
            ],
        ];
        boardService.getGameById = jest.fn().mockResolvedValue(game);

        const MOCK_PLAYERS = [
            { id: '1', name: 'Player1' },
            { id: '2', name: 'Player2' },
        ];
        gameRoom.rooms.get = jest.fn().mockReturnValue({ players: MOCK_PLAYERS });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        jest.spyOn(service as any, 'shuffleArray').mockImplementation((arr) => arr);

        await service.placePlayersOnStartingPoints(MOCK_ROOM_ID);

        expect(gameRoom.setStartingPoints).toHaveBeenCalledTimes(2);
        expect(gameRoom.setStartingPoints).toHaveBeenCalledWith(
            MOCK_ROOM_ID,
            expect.objectContaining({ x: 0, y: 0 }),
            expect.objectContaining(MOCK_PLAYERS[0]),
        );
        expect(gameRoom.setStartingPoints).toHaveBeenCalledWith(
            MOCK_ROOM_ID,
            expect.objectContaining({ x: 0, y: 1 }),
            expect.objectContaining(MOCK_PLAYERS[1]),
        );

        expect(game.board[0][2].item.name).toBe('');
        expect(game.board[0][2].item.description).toBe('');
    });

    describe('shuffleArray', () => {
        it('should shuffle the array and maintain all elements', () => {
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            const originalArray = [1, 2, 3, 4, 5];
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const shuffledArray = (service as any).shuffleArray([...originalArray]);
            expect(shuffledArray.length).toBe(originalArray.length);
            originalArray.forEach((element) => {
                expect(shuffledArray).toContain(element);
            });
        });

        it('should return an empty array when given an empty array', () => {
            const emptyArray: number[] = [];
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const result = (service as any).shuffleArray(emptyArray);
            expect(result).toEqual([]);
        });

        it('should return the same array when given an array with one element', () => {
            const singleElementArray = [1];
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const result = (service as any).shuffleArray(singleElementArray);
            expect(result).toEqual(singleElementArray);
        });
    });
});
