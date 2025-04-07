import { Test, TestingModule } from '@nestjs/testing';
import { VirtualPlayerService } from './virtual-player.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { TimerService } from '@app/services/time/time.service';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { VirtualMovementService } from '@app/services/virtual-player/virtual-movement-service/virtual-player-movement.service';
import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { ModuleRef } from '@nestjs/core';
import { Actions, VirtualPlayerTypes } from '@common/enums';
import { Player, RoomData } from '@common/interfaces';
import { TURN_DELAY } from '@common/constants';
import { MOCK_PLAYERS, MOCK_ROOM } from '@common/constants.spec';
import { MILLISECOND_MULTIPLIER } from '@app/services/virtual-player/virtual-player-utils';

describe('VirtualPlayerService', () => {
    let service: VirtualPlayerService;
    let mockGameRoomService: jest.Mocked<GameRoomService>;
    let mockTimeService: jest.Mocked<TimerService>;
    let mockGameModeService: jest.Mocked<GameModeService>;
    let mockVirtualMovement: jest.Mocked<VirtualMovementService>;
    let mockGameLogicGateway: jest.Mocked<GameLogicGateway>;
    let mockModuleRef: jest.Mocked<ModuleRef>;

    const mockPlayer: Player = MOCK_PLAYERS[0];

    const mockRoom: RoomData = MOCK_ROOM;

    beforeEach(async () => {
        mockGameRoomService = {
            rooms: new Map([['room1', mockRoom]]),
        } as unknown as jest.Mocked<GameRoomService>;

        mockTimeService = {
            stopTimer: jest.fn(),
        } as unknown as jest.Mocked<TimerService>;

        mockGameModeService = {
            isPartOfTeam: jest.fn().mockReturnValue(false),
            nextTurn: jest.fn(),
        } as unknown as jest.Mocked<GameModeService>;

        mockVirtualMovement = {
            moveVirtualPlayer: jest.fn().mockResolvedValue(false),
            getPlayerPositions: jest.fn().mockReturnValue([]),
            findNearestPath: jest.fn().mockReturnValue({ positions: [] }),
            findPathToExactPosition: jest.fn(),
            checkAdjacentPositions: jest.fn(),
            getItemPositions: jest.fn(),
            seekItems: jest.fn().mockResolvedValue(false),
            delay: jest.fn().mockResolvedValue(undefined),
            getAdjacentPositions: jest.fn().mockReturnValue([]),
        } as unknown as jest.Mocked<VirtualMovementService>;

        mockGameLogicGateway = {
            handleEndTurn: jest.fn(),
            handlePlayerAction: jest.fn(),
            handleCombatAction: jest.fn(),
            server: { to: jest.fn().mockReturnThis(), emit: jest.fn() },
        } as unknown as jest.Mocked<GameLogicGateway>;

        mockModuleRef = {
            get: jest.fn().mockReturnValue(mockGameLogicGateway),
        } as unknown as jest.Mocked<ModuleRef>;

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                VirtualPlayerService,
                { provide: ModuleRef, useValue: mockModuleRef },
                { provide: GameRoomService, useValue: mockGameRoomService },
                { provide: TimerService, useValue: mockTimeService },
                { provide: GameModeService, useValue: mockGameModeService },
                { provide: VirtualMovementService, useValue: mockVirtualMovement },
            ],
        }).compile();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        service = module.get<VirtualPlayerService>(VirtualPlayerService);
        (service as any).gameLogicGateway = mockGameLogicGateway;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('onModuleInit', () => {
        it('should initialize gameLogicGateway', () => {
            service.onModuleInit();
            expect(mockModuleRef.get).toHaveBeenCalledWith(GameLogicGateway);
        });
    });

    describe('turnAction', () => {
        it('should execute turn sequence after delay', async () => {
            jest.useFakeTimers();
            service.turnAction('room1', mockPlayer);
            jest.advanceTimersByTime(TURN_DELAY * MILLISECOND_MULTIPLIER + MILLISECOND_MULTIPLIER);
            expect(mockVirtualMovement.moveVirtualPlayer).toHaveBeenCalled();
            jest.useRealTimers();
        });

        it('should handle errors and end turn', async () => {
            mockGameRoomService.rooms.get = jest.fn().mockReturnValue(undefined);
            jest.useFakeTimers();
            service.turnAction('room1', mockPlayer);
            jest.advanceTimersByTime(TURN_DELAY * MILLISECOND_MULTIPLIER + MILLISECOND_MULTIPLIER);
            expect(mockGameLogicGateway.handleEndTurn).toHaveBeenCalled();
            jest.useRealTimers();
        });
    });

    describe('combatAnswer', () => {
        it('should choose to escape when defensive and low health', async () => {
            const defensivePlayer = {
                ...mockPlayer,
                type: VirtualPlayerTypes.DEFENSIVE,
                stats: { ...mockPlayer.stats, life: 50 },
            };

            jest.useFakeTimers();
            service.combatAnswer(defensivePlayer, 'room1');
            jest.advanceTimersByTime(TURN_DELAY * MILLISECOND_MULTIPLIER + MILLISECOND_MULTIPLIER);

            expect(mockGameLogicGateway.handleCombatAction).toHaveBeenCalledWith(expect.objectContaining({ action: Actions.ESCAPE }));
            jest.useRealTimers();
        });

        it('should choose to attack by default', async () => {
            jest.useFakeTimers();
            service.combatAnswer(mockPlayer, 'room1');
            jest.advanceTimersByTime(TURN_DELAY * MILLISECOND_MULTIPLIER + 1000);

            expect(mockGameLogicGateway.handleCombatAction).toHaveBeenCalledWith(expect.objectContaining({ action: Actions.ATTACK }));
            jest.useRealTimers();
        });
    });

    describe('afterCombatTurn', () => {
        it('should continue turn after combat', async () => {
            jest.useFakeTimers();
            service.afterCombatTurn(mockPlayer, 'room1');
            jest.advanceTimersByTime(TURN_DELAY * MILLISECOND_MULTIPLIER);

            expect(mockVirtualMovement.moveVirtualPlayer).toHaveBeenCalled();
            jest.useRealTimers();
        });
    });

    // describe('captureTheFlagSequence', () => {
    //     it('should seek flag in CTF mode', async () => {
    //         const ctfRoom = {
    //             ...mockRoom,
    //             map: { ...mockRoom.map, gameMode: GameModes.CTF }
    //         };
    //
    //         mockGameRoomService.rooms.get = jest.fn().mockReturnValue(ctfRoom);
    //         mockVirtualMovement.seekItems();
    //
    //         const result = await service['captureTheFlagSequence'](ctfRoom, mockPlayer, {
    //             grid: ctfRoom.map,
    //             roomId: 'room1'
    //         });
    //
    //         expect(result).toBe(true);
    //         expect(mockVirtualMovement.seekItems).toHaveBeenCalled();
    //     });
    // });
    //
    // describe('defensiveSequence', () => {
    //     it('should seek defense items first', async () => {
    //         mockVirtualMovement.seekDefenseItems.mockResolvedValue(true);
    //
    //         await service['defensiveSequence'](
    //             mockPlayer,
    //             { grid: mockRoom.map, roomId: 'room1' },
    //             mockRoom
    //         );
    //
    //         expect(mockVirtualMovement.seekDefenseItems).toHaveBeenCalled();
    //     });
    // });
    //
    // describe('aggressiveSequence', () => {
    //     it('should seek players or items', async () => {
    //         await service['aggressiveSequence'](
    //             mockPlayer,
    //             { grid: mockRoom.map, roomId: 'room1' },
    //             mockRoom
    //         );
    //
    //         expect(mockVirtualMovement.seekPlayers).toHaveBeenCalled();
    //     });
    // });
    //
    // describe('flagTakenSequence', () => {
    //     it('should handle flag taken by opponent', async () => {
    //         const flagHolder = { ...mockPlayer, id: 'player2' };
    //         const ctfRoom = {
    //             ...mockRoom,
    //             map: { ...mockRoom.map, gameMode: GameModes.CTF },
    //             flagHolderId: 'player2',
    //             players: [mockPlayer, flagHolder]
    //         };
    //
    //         mockGameRoomService.rooms.get.mockReturnValue(ctfRoom);
    //         mockVirtualMovement.findNearestPath.mockReturnValue({ positions: [] });
    //
    //         const result = await service['flagTakenSequence'](
    //             ctfRoom,
    //             mockPlayer,
    //             {
    //                 grid: ctfRoom.map,
    //                 roomId: 'room1',
    //                 flagHolder
    //             }
    //         );
    //
    //         expect(result).toBe(true);
    //         expect(mockVirtualMovement.moveVirtualPlayer).toHaveBeenCalled();
    //     });
    // });
});
