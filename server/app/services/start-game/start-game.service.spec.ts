import { GameService } from '@app/services/action-logic/action-logic.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { BoardService } from '@app/services/game/game.service';
import { GAME_DATA } from '@common/constants.spec';
import { Test, TestingModule } from '@nestjs/testing';
import { StartGameService } from './start-game.service';
import { CombatService } from '@app/services/combat-logic/combat-logic.service';

describe('StartGameService', () => {
    let service: StartGameService;
    let gameService: GameService;
    let gameRoom: GameRoomService;
    let boardService: BoardService;
    let combatService: CombatService;

    beforeEach(async () => {
        gameService = {
            initGame: jest.fn(),
        } as unknown as GameService;

        gameRoom = {
            rooms: new Map(MOCK_ROOMS),
        } as unknown as GameRoomService;

        boardService = {
            getGameById: jest.fn(),
        } as unknown as BoardService;

        combatService = {
            startCombat: jest.fn(),
            initGame: jest.fn(),
        } as unknown as CombatService;

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                StartGameService,
                { provide: GameService, useValue: gameService },
                { provide: GameRoomService, useValue: gameRoom },
                { provide: BoardService, useValue: boardService },
                { provide: CombatService, useValue: combatService },
            ],
        }).compile();

        service = module.get<StartGameService>(StartGameService);
    });

    afterEach(async () => {
        jest.restoreAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should initialize players correctly', () => {
        service.initPlayers(MOCK_ROOM_ID);
        expect(service.roomId).toBe(MOCK_ROOM_ID);
        expect(service.players).toEqual(MOCK_PLAYERS);
    });

    it('should return the correct starting point for a player', () => {
        const playerId = MOCK_PLAYERS[0].id;
        service.setPlayerStartingPoint(playerId, STARTING_POINT1);
        expect(service.getStartingPoint(playerId)).toEqual(STARTING_POINT1);
    });

    it('should retrieve game correctly', async () => {
        const game = GAME_DATA;
        boardService.getGameById = jest.fn().mockResolvedValue(game);
        (service as StartGameService).roomId = MOCK_ROOM_ID;
        const result = await service.getGame();
        expect(result).toEqual(game);
    });

    it('should place players on starting points', async () => {
        (service as StartGameService).players = [...MOCK_PLAYERS];

        jest.spyOn(service, 'getGame').mockResolvedValue(GAME_DATA);

        await service.placePlayersOnStartingPoints();

        expect([STARTING_POINT1, STARTING_POINT2]).toContainEqual(MOCK_PLAYERS[0].position);
        expect([STARTING_POINT1, STARTING_POINT2]).toContainEqual(MOCK_PLAYERS[1].position);
    });
});

const MOCK_ROOM_ID = 'room123';
const MOCK_MAP_ID = 'map123';
const MOCK_PLAYERS = [
    { id: 'player1', name: 'Player 1', isHost: false, position: { x: 0, y: 0 } },
    { id: 'player2', name: 'Player 2', isHost: true, position: { x: 0, y: 0 } },
];

const STARTING_POINT1 = { x: 4, y: 1 };
const STARTING_POINT2 = { x: 9, y: 0 };

const MOCK_ROOMS = new Map([[MOCK_ROOM_ID, { players: MOCK_PLAYERS, mapId: MOCK_MAP_ID }]]);
