import { Test, TestingModule } from '@nestjs/testing';
import { VirtualPlayerService } from './virtual-player.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { TimerService } from '@app/services/time/time.service';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { VirtualMovementService } from '@app/services/virtual-player/virtual-movement-service/virtual-player-movement.service';
import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { ModuleRef } from '@nestjs/core';
import { Actions, GameModes, VirtualPlayerTypes } from '@common/enums';
import { Grid, Item, Path, Player, RoomData } from '@common/interfaces';
import { TURN_DELAY } from '@common/constants';
import { GAME_DATA, MOCK_PLAYERS, MOCK_ROOM } from '@common/constants.spec';
import { MILLISECOND_MULTIPLIER, VirtualSeek } from '@app/services/virtual-player/virtual-player-utils';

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
        service = module.get<VirtualPlayerService>(VirtualPlayerService);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
            mockGameRoomService.rooms.get = jest.fn().mockReturnValue(mockRoom);
            jest.useFakeTimers();
            service['captureTheFlagSequence'] = jest.fn();
            service.turnAction('room1', mockPlayer);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            jest.advanceTimersByTime(10000);
            expect(service['captureTheFlagSequence']).toHaveBeenCalled();
            jest.useRealTimers();
        });

        it('should handle early returns', async () => {
            mockGameRoomService.rooms.get = jest.fn().mockReturnValue(undefined);
            jest.useFakeTimers();
            service.turnAction('room1', mockPlayer);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            jest.advanceTimersByTime(10000);
            expect(mockGameLogicGateway.handleEndTurn).not.toHaveBeenCalled();
            jest.useRealTimers();
        });
        it('should handle errors and end turn', async () => {
            mockGameRoomService.rooms.get = jest.fn().mockReturnValue(mockRoom);
            jest.useFakeTimers();
            service.turnAction('room1', mockPlayer);
            service['captureTheFlagSequence'] = jest.fn().mockImplementation(() => {
                throw new Error('Error');
            });
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            jest.advanceTimersByTime(10000);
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
            jest.advanceTimersByTime(TURN_DELAY * MILLISECOND_MULTIPLIER + MILLISECOND_MULTIPLIER);

            expect(mockGameLogicGateway.handleCombatAction).toHaveBeenCalledWith(expect.objectContaining({ action: Actions.ATTACK }));
            jest.useRealTimers();
        });
    });

    describe('afterCombatTurn', () => {
        it('should continue turn after combat', async () => {
            jest.useFakeTimers();
            service['captureTheFlagSequence'] = jest.fn();
            service.afterCombatTurn(mockPlayer, 'room1');
            jest.advanceTimersByTime(TURN_DELAY * MILLISECOND_MULTIPLIER);
            expect(service['captureTheFlagSequence']).toHaveBeenCalled();
            jest.useRealTimers();
        });
        it('should handle errors  after combat', async () => {
            jest.useFakeTimers();
            service['captureTheFlagSequence'] = jest.fn().mockImplementation(() => {
                throw new Error('Error');
            });
            service.afterCombatTurn(mockPlayer, 'room1');
            jest.advanceTimersByTime(TURN_DELAY * MILLISECOND_MULTIPLIER);
            expect(mockGameLogicGateway.handleEndTurn).toHaveBeenCalled();
            jest.useRealTimers();
        });
    });

    describe('captureTheFlagSequence', () => {
        it('should seek flag in CTF mode', async () => {
            const ctfRoom = {
                ...mockRoom,
                map: { ...mockRoom.map, gameMode: GameModes.CTF },
            };
            mockPlayer.startingPoint = { x: 0, y: 0 };
            mockGameRoomService.rooms.get = jest.fn().mockReturnValue(ctfRoom);
            await service['seekItems'](mockPlayer, { roomId: 'room1', grid: GAME_DATA as Grid }, { isOffensive: true, isLookingForFlag: true });

            const result = await service['captureTheFlagSequence'](ctfRoom, mockPlayer, {
                grid: ctfRoom.map,
                roomId: 'room1',
            });

            expect(result).toBe(true);
        });
    });

    describe('defensiveSequence', () => {
        it('should seek defense items first', async () => {
            service['seekDefenseItems'] = jest.fn().mockResolvedValue(true);

            await service['defensiveSequence'](mockPlayer, { grid: mockRoom.map, roomId: 'room1' }, mockRoom);

            expect(service['seekDefenseItems']).toHaveBeenCalled();
        });
    });

    describe('aggressiveSequence', () => {
        it('should seek players or items', async () => {
            service['seekPlayers'] = jest.fn().mockResolvedValue(true);
            await service['aggressiveSequence'](mockPlayer, { grid: mockRoom.map, roomId: 'room1' }, mockRoom);

            expect(service['seekPlayers']).toHaveBeenCalled();
        });
    });

    describe('flagTakenSequence', () => {
        it('should handle flag taken by opponent', async () => {
            const flagHolder = { ...mockPlayer, id: 'player2' };
            const ctfRoom = {
                ...mockRoom,
                map: { ...mockRoom.map, gameMode: GameModes.CTF },
                flagHolderId: 'player2',
                players: [mockPlayer, flagHolder],
            };

            mockGameRoomService.rooms.get = jest.fn().mockReturnValue(ctfRoom);
            mockVirtualMovement.findNearestPath.mockReturnValue({ positions: [], cost: 0, turns: 0 });

            const result = await service['flagTakenSequence'](ctfRoom, mockPlayer, {
                grid: ctfRoom.map,
                roomId: 'room1',
                flagHolder,
            });

            expect(result).toBe(true);
            expect(mockVirtualMovement.moveVirtualPlayer).toHaveBeenCalled();
        });
    });
    describe('seek', () => {
        const seekPlayer = { ...mockPlayer, inventory: mockPlayer.inventory, seekResult: mockPlayer.seekResult };
        const gridInfo = {
            grid: mockRoom.map,
            roomId: 'room1',
        };
        seekPlayer.inventory = ['item1' as unknown as Item, 'item2' as unknown as Item];
        seekPlayer.seekResult.hasActionsLeft = true;
        const seekParams = {
            player: seekPlayer,
            gridInfo,
            room: mockRoom,
            roomId: 'room1',
        } as VirtualSeek;
        describe('seekDirectPlayerOrItems', () => {
            it('should seek players and items', async () => {
                service['seekPlayers'] = jest.fn().mockResolvedValue(false);
                service['seekItems'] = jest.fn().mockResolvedValue(true);
                await service['seekDirectPlayerOrItems'](seekParams);
                expect(service['seekItems']).toHaveBeenCalled();
            });
            it('should return early if found player', async () => {
                service['seekPlayers'] = jest.fn().mockResolvedValue(true);
                await service['seekDirectPlayerOrItems'](seekParams);
                expect(service['seekPlayers']).toHaveBeenCalled();
            });
        });
        describe('seekItems', () => {
            it('should seek items', async () => {
                seekPlayer.stats.speed = 6;
                mockVirtualMovement.getItemPositions.mockReturnValue([{ x: 1, y: 1 }]);
                mockVirtualMovement.findPathToExactPosition.mockReturnValue({} as Path);
                await service['seekItems'](seekPlayer, gridInfo, { isOffensive: true, isLookingForFlag: false });
                expect(mockVirtualMovement.getItemPositions).toHaveBeenCalled();
            });
            it('should seek for flag', async () => {
                seekPlayer.stats.speed = 6;
                mockVirtualMovement.getItemPositions.mockReturnValue([{ x: 1, y: 1 }]);
                mockVirtualMovement.findPathToExactPosition.mockReturnValue(undefined);
                await service['seekItems'](seekPlayer, gridInfo, { isOffensive: true, isLookingForFlag: true });
                expect(mockVirtualMovement.getItemPositions).toHaveBeenCalled();
            });
            it('should return false', async () => {
                seekPlayer.stats.speed = 6;
                mockVirtualMovement.getItemPositions.mockReturnValue([{ x: 1, y: 1 }]);
                mockVirtualMovement.findPathToExactPosition.mockReturnValue(undefined);
                const result = await service['seekItems'](seekPlayer, gridInfo, { isOffensive: true, isLookingForFlag: false });
                expect(result).toBeFalsy();
            });
        });
        describe('seekDefenseItems', () => {
            it('should return early', async () => {
                expect(await service['seekDefenseItems'](seekPlayer, gridInfo)).toBe(true);
            });
            it('should go through all loops', async () => {
                seekPlayer.inventory = [];
                service['seekItems'] = jest.fn().mockResolvedValue(false);
                expect(await service['seekDefenseItems'](seekPlayer, gridInfo)).toBe(false);
            });
            it('should return early on the first loop', async () => {
                seekPlayer.inventory = [];
                service['seekItems'] = jest.fn().mockImplementation(() => {
                    seekPlayer.inventory = ['item1' as unknown as Item, 'item2' as unknown as Item];
                    return true;
                });
                expect(await service['seekDefenseItems'](seekPlayer, gridInfo)).toBe(true);
            });
            it('should return early on the second loop', async () => {
                seekPlayer.inventory = [];
                service['seekItems'] = jest
                    .fn()
                    .mockImplementationOnce(() => {
                        return false;
                    })
                    .mockImplementationOnce(() => {
                        seekPlayer.inventory = ['item1' as unknown as Item, 'item2' as unknown as Item];
                        return true;
                    });
                expect(await service['seekDefenseItems'](seekPlayer, gridInfo)).toBe(true);
            });
        });
    });
});
