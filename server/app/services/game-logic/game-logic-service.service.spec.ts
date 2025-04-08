import { Test, TestingModule } from '@nestjs/testing';
import { GameLogicService } from '@app/services/game-logic/game-logic-service.service';
import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { VirtualPlayerService } from '@app/services/virtual-player/virtual-player-service/virtual-player.service';
import { ItemGateway } from '@app/gateways/items/items.gateway';
import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { ModuleRef } from '@nestjs/core';
import { MOVEMENT_DELAY } from '@common/constants';
import { Directions, ItemId, ItemTypes } from '@common/enums';
import { ActiveGameEvents, CTFEvents } from '@common/gateway-events';
import { CombatAction, Player, RoomData } from '@common/interfaces';
import { Server } from 'socket.io';
import { AttackResult } from '@app/interfaces/game-logic-interfaces';

describe('GameLogicService', () => {
    let service: GameLogicService;
    let mockCombatService: Partial<CombatService>;
    let mockGameModeService: Partial<GameModeService>;
    let mockMovementService: Partial<MovementService>;
    let mockVirtualPlayerService: Partial<VirtualPlayerService>;
    let mockItemGateway: Partial<ItemGateway>;
    let mockGameLogicGateway: Partial<GameLogicGateway>;
    let mockModuleRef: Partial<ModuleRef>;
    let mockServer: Server

    beforeEach(async () => {
        mockCombatService = {
            findNextPlayerPosition: jest.fn(),
        };

        mockGameModeService = {
            flagDropped: jest.fn(),
            checkFlagCaptured: jest.fn(),
            setTilesVisited: jest.fn(),
        };

        mockMovementService = {
            delay: jest.fn().mockResolvedValue(undefined),
            decreaseSpeed: jest.fn(),
        };

        mockVirtualPlayerService = {
            afterCombatTurn: jest.fn(),
            turnAction: jest.fn(),
        };

        mockItemGateway = {
            handleDroppedItems: jest.fn(),
        };

        mockGameLogicGateway = {
			server: mockServer,
            handleEndTurn: jest.fn(),
        };

        mockModuleRef = {
            get: jest.fn().mockImplementation((type) => {
                if (type === ItemGateway) return mockItemGateway;
                if (type === GameLogicGateway) return mockGameLogicGateway;
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GameLogicService,
                { provide: CombatService, useValue: mockCombatService },
                { provide: ModuleRef, useValue: mockModuleRef },
                { provide: GameModeService, useValue: mockGameModeService },
                { provide: MovementService, useValue: mockMovementService },
                { provide: VirtualPlayerService, useValue: mockVirtualPlayerService },
            ],
        }).compile();

        service = module.get<GameLogicService>(GameLogicService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('onModuleInit', () => {
        it('should initialize gateways', () => {
            expect(mockModuleRef.get).toHaveBeenCalledWith(ItemGateway);
            expect(mockModuleRef.get).toHaveBeenCalledWith(GameLogicGateway);
            expect(service['itemGateway']).toBeDefined();
            expect(service['gameLogicGateway']).toBeDefined();
        });
    });

    describe('setNextPosition', () => {
        it('should return starting position if player is at starting point', () => {
            const player = {
                position: { x: 1, y: 1 },
                startingPoint: { x: 1, y: 1 },
                type: 'player',
                inventory: [],
            } as unknown as Player;
            const data = { roomId: 'room1' } as CombatAction;
            const room = { map: { board: [] } } as RoomData;

            const result = service.setNextPosition(player, data, room);
            expect(result).toEqual({ x: 1, y: 1 });
        });

        it('should call findNextPlayerPosition if not at starting point', () => {
            const player = {
                position: { x: 1, y: 1 },
                startingPoint: { x: 0, y: 0 },
                type: 'player',
                inventory: [],
            } as unknown as Player;
            const data = { roomId: 'room1' } as CombatAction;
            const room = { map: { board: [] } } as RoomData;

            mockCombatService.findNextPlayerPosition = jest.fn().mockReturnValue({ x: 2, y: 2 });
            const result = service.setNextPosition(player, data, room);
            expect(mockCombatService.findNextPlayerPosition).toHaveBeenCalledWith({ x: 0, y: 0 }, 'room1');
            expect(result).toEqual({ x: 2, y: 2 });
        });

        it('should handle dropped items for player type', () => {
            const player = {
                position: { x: 1, y: 1 },
                startingPoint: { x: 0, y: 0 },
                type: 'player',
                inventory: ['item1'],
            } as unknown as Player;
            const data = { roomId: 'room1' } as CombatAction;
            const room = { map: { board: [] } } as RoomData;

            service.setNextPosition(player, data, room);
            expect(mockItemGateway.handleDroppedItems).toHaveBeenCalled();
        });
    });

    describe('handleCombat', () => {
        it('should handle flag drop for player type', async () => {
            const player = {
                id: 'player1',
                type: 'player',
                inventory: [{ id: 'flag_red' }],
                position: { x: 1, y: 1 },
            } as unknown as Player;
            const data = { roomId: 'room1' } as CombatAction;
            const nextPosition = { x: 2, y: 2 };
            const room = {
                players: [{ id: 'player1' }],
                currentTurn: { type: 'player', id: 'player1' },
            } as unknown as RoomData;
            const result = {
                gameState: {
                    players: [{ id: 'player1', type: 'player' }, { id: 'player2' }],
                },
            } as AttackResult;

            await service.handleCombat(player, data, nextPosition, room, result);
            expect(mockGameModeService.flagDropped).toHaveBeenCalledWith('room1');
            expect(mockGameLogicGateway.server.emit).toHaveBeenCalledWith(CTFEvents.FlagDropped);
        });

        it('should update player position and inventory', async () => {
            const player = {
                id: 'player1',
                type: 'player',
                inventory: ['item1'],
                position: { x: 1, y: 1 },
            } as unknown;
            const data = { roomId: 'room1' } as unknown;
            const nextPosition = { x: 2, y: 2 };
            const room = {
                players: [{ id: 'player1', inventory: ['item1'] }],
                currentTurn: { type: 'player', id: 'player1' },
            } as unknown;
            const result = {
                gameState: {
                    players: [{ id: 'player1', type: 'player' }, { id: 'player2' }],
                },
            } as unknown;

            await service.handleCombat(player, data, nextPosition, room, result);
            expect(room.players[0].position).toEqual({ x: 2, y: 2 });
            expect(room.players[0].inventory).toEqual([]);
        });

        it('should handle virtual player turn after combat', async () => {
            const player = {
                id: 'player1',
                type: 'player',
                inventory: [],
                position: { x: 1, y: 1 },
            } as unknown;
            const data = { roomId: 'room1' } as unknown;
            const nextPosition = { x: 2, y: 2 };
            const room = {
                players: [{ id: 'virtual1', type: 'virtual' }, { id: 'player1' }],
                currentTurn: { type: 'virtual', id: 'virtual1' },
            } as unknown;
            const result = {
                gameState: {
                    players: [{ id: 'virtual1', type: 'virtual' }, { id: 'player1' }],
                },
            } as unknown;

            await service.handleCombat(player, data, nextPosition, room, result);
            expect(mockVirtualPlayerService.afterCombatTurn).toHaveBeenCalled();
        });

        it('should handle normal player turn after combat', async () => {
            const player = {
                id: 'player1',
                type: 'player',
                inventory: [],
                position: { x: 1, y: 1 },
            } as unknown;
            const data = { roomId: 'room1' } as unknown;
            const nextPosition = { x: 2, y: 2 };
            const room = {
                players: [{ id: 'player1' }],
                currentTurn: { type: 'player', id: 'player1' },
            } as unknown;
            const result = {
                gameState: {
                    players: [{ id: 'player2' }, { id: 'player1', type: 'player' }],
                },
            } as unknown;

            await service.handleCombat(player, data, nextPosition, room, result);
            expect(mockGameLogicGateway.handleEndTurn).toHaveBeenCalledWith({ roomId: 'room1' });
        });
    });

    describe('turnAction', () => {
        it('should call virtualPlayerService.turnAction', () => {
            const roomId = 'room1';
            const currentPlayer = { id: 'player1', type: 'player' } as Player;
            service.turnAction(roomId, currentPlayer);
            expect(mockVirtualPlayerService.turnAction).toHaveBeenCalledWith(roomId, currentPlayer);
        });
    });

    describe('moveAction', () => {
        it('should handle item pickup', async () => {
            const moveAction = {
                data: {
                    roomId: 'room1',
                    grid: {
                        board: [[{ item: { name: 'sword', description: '' }, position: { x: 0, y: 0 } }]],
                    },
                    path: { positions: [{ x: 0, y: 0 }] },
                },
                movingPlayer: {
                    id: 'player1',
                    position: { x: 0, y: 0 },
                    lastDirection: Directions.RIGHT,
                    inventory: [],
                },
                playerInRoom: {
                    id: 'player1',
                    inventory: [],
                    playerStats: { nItemsCollected: 0 },
                },
                room: {
                    players: [{ id: 'player1' }],
                },
                nextPosition: { x: 0, y: 0 },
                index: 0,
            } as unknown;

            const result = await service.moveAction(moveAction);
            expect(mockGameLogicGateway.server.emit).toHaveBeenCalledWith(ActiveGameEvents.ItemPickedUp, expect.anything());
            expect(result).toBe(false);
        });

        it('should handle winning team check', async () => {
            const moveAction = {
                data: {
                    roomId: 'room1',
                    grid: {
                        board: [[{ item: { name: '', description: '' }, position: { x: 0, y: 0 } }]],
                    },
                    path: { positions: [{ x: 0, y: 0 }] },
                },
                movingPlayer: {
                    id: 'player1',
                    position: { x: 0, y: 0 },
                    lastDirection: Directions.RIGHT,
                    inventory: [],
                },
                playerInRoom: {
                    id: 'player1',
                    inventory: [],
                    playerStats: { nItemsCollected: 0 },
                },
                room: {
                    players: [{ id: 'player1' }],
                },
                nextPosition: { x: 0, y: 0 },
                index: 0,
            } as unknown;

            mockGameModeService.checkFlagCaptured = jest.fn().mockReturnValue('red');
            const result = await service.moveAction(moveAction);
            expect(result).toBe(true);
            expect(mockGameLogicGateway.server.emit).toHaveBeenCalledWith(CTFEvents.FlagCaptured, { winningTeam: 'red' });
        });

        it('should handle player disconnect when room is missing', async () => {
            const moveAction = {
                data: {
                    roomId: 'room1',
                    grid: {
                        board: [[]],
                    },
                    path: { positions: [{ x: 0, y: 0 }] },
                },
                movingPlayer: {
                    id: 'player1',
                    position: { x: 0, y: 0 },
                    lastDirection: Directions.RIGHT,
                    inventory: [],
                },
                playerInRoom: null,
                room: null,
                nextPosition: { x: 0, y: 0 },
                index: 0,
            } as unknown;

            const result = await service.moveAction(moveAction);
            expect(result).toBe(true);
            expect(mockGameLogicGateway.server.emit).toHaveBeenCalledWith(ActiveGameEvents.PlayerDisconnect, { playerId: 'player1' });
        });
    });

    describe('private methods', () => {
        describe('moveLogic', () => {
            it('should update player position and emit events', async () => {
                const moveAction = {
                    data: {
                        roomId: 'room1',
                        grid: {
                            board: [[]],
                        },
                        path: { positions: [{ x: 1, y: 1 }] },
                        isRightClick: false,
                    },
                    movingPlayer: {
                        id: 'player1',
                        position: { x: 0, y: 0 },
                        lastDirection: Directions.RIGHT,
                        inventory: [],
                    },
                    playerInRoom: {
                        id: 'player1',
                        inventory: [],
                        playerStats: { nItemsCollected: 0 },
                    },
                    room: {
                        players: [{ id: 'player1' }],
                    },
                    nextPosition: { x: 1, y: 1 },
                    index: 0,
                } as unknown;

                // Access private method
                const result = await (service as unknown).moveLogic(moveAction);

                expect(mockGameLogicGateway.server.emit).toHaveBeenCalledWith(
                    ActiveGameEvents.PlayerNextPosition,
                    expect.objectContaining({
                        nextPosition: { x: 1, y: 1 },
                    }),
                );
                expect(mockGameModeService.setTilesVisited).toHaveBeenCalled();
                expect(mockMovementService.decreaseSpeed).toHaveBeenCalled();
                expect(moveAction.movingPlayer.position).toEqual({ x: 1, y: 1 });
                expect(result).toBeUndefined();
            });
        });

        describe('handleItemPickup', () => {
            it('should handle item pickup correctly', () => {
                const itemPickup = {
                    tile: {
                        item: {
                            name: 'sword',
                            description: 'A sharp sword',
                        },
                        position: { x: 1, y: 1 },
                    },
                    playerInRoom: {
                        inventory: [],
                        playerStats: {
                            nItemsCollected: 0,
                        },
                    },
                    movingPlayer: {
                        id: 'player1',
                        position: { x: 1, y: 1 },
                    },
                    roomId: 'room1',
                } as unknown;

                const result = (service as unknown).handleItemPickup(itemPickup);

                expect(result).toBe(true);
                expect(itemPickup.playerInRoom.inventory.length).toBe(1);
                expect(itemPickup.playerInRoom.playerStats.nItemsCollected).toBe(1);
                expect(mockGameLogicGateway.server.emit).toHaveBeenCalledWith(
                    ActiveGameEvents.ItemPickedUp,
                    expect.objectContaining({
                        item: expect.anything(),
                        itemPosition: { x: 1, y: 1 },
                        playerId: 'player1',
                    }),
                );
            });
        });

        describe('checkWinningTeam', () => {
            it('should return true and emit event when winning team exists', () => {
                const roomId = 'room1';
                const player = { id: 'player1' } as Player;

                mockGameModeService.checkFlagCaptured = jest.fn().mockReturnValue('red');
                const result = (service as unknown).checkWinningTeam(roomId, player);

                expect(result).toBe(true);
                expect(mockGameLogicGateway.server.emit).toHaveBeenCalledWith(CTFEvents.FlagCaptured, { winningTeam: 'red' });
            });

            it('should return undefined when no winning team', () => {
                const roomId = 'room1';
                const player = { id: 'player1' } as Player;

                mockGameModeService.checkFlagCaptured = jest.fn().mockReturnValue(null);
                const result = (service as unknown).checkWinningTeam(roomId, player);

                expect(result).toBeUndefined();
            });
        });
    });
});
