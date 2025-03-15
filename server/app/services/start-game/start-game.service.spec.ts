import { BoardService } from '@app/services/board/board.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { MOCK_ROOM_ID, MOCK_ROOMS, STARTING_POINT1, STARTING_POINT2 } from '@app/services/test-consts';
import { GAME_DATA } from '@common/constants.spec';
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

        const module: TestingModule = await Test.createTestingModule({
            providers: [StartGameService, { provide: GameRoomService, useValue: gameRoom }, { provide: BoardService, useValue: boardService }],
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

    it('should place players on starting points', async () => {
        const game = GAME_DATA;
        boardService.getGameById = jest.fn().mockResolvedValue(game);

        await service.placePlayersOnStartingPoints(MOCK_ROOM_ID);

        expect(gameRoom.setStartingPoints).toHaveBeenCalledWith(
            MOCK_ROOM_ID,
            expect.objectContaining(STARTING_POINT1),
            expect.objectContaining({
                id: expect.any(String),
                name: expect.any(String),
                position: expect.objectContaining({ x: expect.any(Number), y: expect.any(Number) }),
            }),
        );
        expect(gameRoom.setStartingPoints).toHaveBeenCalledWith(
            MOCK_ROOM_ID,
            expect.objectContaining(STARTING_POINT2),
            expect.objectContaining({
                id: expect.any(String),
                name: expect.any(String),
                position: expect.objectContaining({ x: expect.any(Number), y: expect.any(Number) }),
            }),
        );
    });
});
