import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { TurnService } from '@app/services/turns/turn-service';
import { MOCK_PLAYERS, MOCK_ROOM } from '@common/constants.spec';
import { Actions, CombatResults, Directions, Players } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatAction, GameState, Grid, MovePlayer, Path, Player, SocketPayload, ToggleDoor } from '@common/interfaces';
import { Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { GameLogicGateway } from './game-logic.gateway';

describe('GameLogicGateway', () => {
    let gateway: GameLogicGateway;
    let movementService: MovementService;
    let turnService: TurnService;
    let mockGameRoomService: GameRoomService;
    let server: Server;
    let player: Player;
    let path: Path;
    let grid: Grid;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GameLogicGateway,
                {
                    provide: CombatService,
                    useValue: {
                        handleStartCombat: jest.fn(),
                        processCombatAction: jest.fn(),
                        findNextPlayerPosition: jest.fn(),
                    },
                },
                {
                    provide: MovementService,
                    useValue: {
                        delay: jest.fn(),
                        decreaseSpeed: jest.fn(),
                    },
                },
                {
                    provide: GameRoomService,
                    useValue: {
                        getPlayers: jest.fn(),
                        rooms: new Map(),
                    },
                },
                {
                    provide: TurnService,
                    useValue: {
                        nextTurn: jest.fn(),
                    },
                },
                Logger,
            ],
        }).compile();

        mockGameRoomService = module.get<GameRoomService>(GameRoomService);
        gateway = module.get<GameLogicGateway>(GameLogicGateway);
        movementService = module.get<MovementService>(MovementService);
        turnService = module.get<TurnService>(TurnService);
        server = { to: jest.fn().mockReturnThis(), emit: jest.fn() } as unknown as Server;
        gateway.server = server;
        jest.spyOn(Logger.prototype, 'warn').mockImplementation(jest.fn());
        Object.defineProperty(mockGameRoomService, 'rooms', {
            value: new Map([['room1', MOCK_ROOM]]),
            writable: true,
        });
        Object.defineProperty(mockGameRoomService, 'getPlayers', {
            value: jest.fn().mockReturnValue(MOCK_PLAYERS),
        });
        player = MOCK_PLAYERS[0];
        path = {
            positions: [
                { x: 1, y: 0 },
                { x: 2, y: 0 },
            ],
            cost: 2,
            turns: 0,
        };
        grid = {
            _id: 'grid1',
            name: 'Test Grid',
            description: 'A test grid for the game.',
            gameMode: 'Classic',
            isHidden: false,
            gridSize: 5,
            imagePayload: '',
            board: [],
            lastModified: '',
        };
    });

    describe('handlePlayerAction', () => {
        it('should emit CombatInitiated with the result from combatService', () => {
            const data = {
                playerId: 'player1',
                roomId: 'room1',
                action: Actions.ATTACK,
                target: MOCK_PLAYERS[0],
            };

            const result = { message: 'yes' };
            jest.spyOn(gateway['combatService'], 'handleStartCombat').mockReturnValue(result);

            gateway.handlePlayerAction(data);

            expect(gateway['combatService'].handleStartCombat).toHaveBeenCalledWith(data.playerId, data.roomId, data.target);
            expect(server.to).toHaveBeenCalledWith(data.roomId);
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.CombatInitiated, result);
        });
    });

    describe('handleCombatAction', () => {
        const mockGameState : GameState = {
            players: MOCK_PLAYERS,
            combat: undefined,
        };

        const resultWithCombat = {
            message: CombatResults.TEST,
            gameState: mockGameState,
        };

        const data: CombatAction = {
            playerId: 'player1',
            roomId: 'room1',
            action: Actions.ATTACK,
        };

        const resultWithoutCombat = {
            message: CombatResults.TEST,
            gameState: {
                players: MOCK_PLAYERS,
                combat: {
                    attacker: 'player1',
                    defender: 'player2',
                    turn: 'yes',
                    initialStats: {
                        attacker: {
                            life: 10,
                            speed: 10,
                            attack: 10,
                            defense: 10,
                            maxSpeed: 10,
                            maxLife: 10,
                        },
                        defender: {
                            life: 10,
                            speed: 10,
                            attack: 10,
                            defense: 10,
                            maxSpeed: 10,
                            maxLife: 10,
                        },
                    },
                },
            },
        };

        it('should emit CombatUpdate with the result from combatService', () => {
            jest.spyOn(gateway['combatService'], 'processCombatAction').mockReturnValue(resultWithoutCombat);

            gateway.handleCombatAction(data);

            expect(gateway['combatService'].processCombatAction).toHaveBeenCalledWith(data.action, data.roomId);
            expect(server.to).toHaveBeenCalledWith(data.roomId);
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.CombatUpdate, resultWithoutCombat);
        });

        it('should set nextPosition to startingPoint when player.position equals player.startingPoint', () => {
            MOCK_PLAYERS[1].position = { x: 1, y: 1 };
            MOCK_PLAYERS[1].startingPoint = { x: 1, y: 1 };

            resultWithCombat.gameState.players = MOCK_PLAYERS;

            jest.spyOn(gateway['combatService'], 'processCombatAction').mockReturnValue(resultWithCombat);

            const emitCalls: [string, unknown][] = [];
            server.emit = jest.fn((event: string, payload: unknown) => {
                emitCalls.push([event, payload]);
                return true;
            });

            gateway.handleCombatAction(data);

            const expectedNextPosition = resultWithCombat.gameState.players[1].startingPoint;
            expect(emitCalls.length).toBe(2);

            expect(emitCalls[0][0]).toBe(ActiveGameEvents.CombatUpdate);
            expect(emitCalls[0][1]).toEqual(resultWithCombat);

            expect(emitCalls[1][0]).toBe(ActiveGameEvents.PlayerNextPosition);
            expect(emitCalls[1][1]).toEqual({
                player: mockGameState.players[1],
                nextPosition: undefined,
            });
        });

        it('should call findNextPlayerPosition when player.position does not equal player.startingPoint', () => {
            
            MOCK_PLAYERS[1].position = { x: 2, y: 2 };
            MOCK_PLAYERS[1].startingPoint = { x: 1, y: 1 };
        
            resultWithCombat.gameState.players = MOCK_PLAYERS;
        
            jest.spyOn(gateway['combatService'], 'processCombatAction').mockReturnValue(resultWithCombat);
        
            const mockNextPosition = { x: 3, y: 3 };
            jest.spyOn(gateway['combatService'], 'findNextPlayerPosition').mockReturnValue(mockNextPosition);
        
            const emitCalls: [string, unknown][] = [];
            server.emit = jest.fn((event: string, payload: unknown) => {
                emitCalls.push([event, payload]);
                return true;
            });
        
            gateway.handleCombatAction(data);
        
            expect(gateway['combatService'].findNextPlayerPosition).toHaveBeenCalledWith(
                MOCK_PLAYERS[1].startingPoint,
                data.roomId
            );

            expect(emitCalls.length).toBe(2);
        
            expect(emitCalls[0][0]).toBe(ActiveGameEvents.CombatUpdate);
            expect(emitCalls[0][1]).toEqual(resultWithCombat);
        
            expect(emitCalls[1][0]).toBe(ActiveGameEvents.PlayerNextPosition);
            expect(emitCalls[1][1]).toEqual({
                player: resultWithCombat.gameState.players[1],
                nextPosition: mockNextPosition,
            });
        });
    });

    describe('handleDoorToggle', () => {
        it('should emit CombatInitiated with the result from combatService', () => {
            const data: ToggleDoor = {
                position: { x: 1, y: 1 },
                isOpened: false,
            };
            gateway.handleDoorToggle(data);
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.DoorUpdate, data);
        });
    });

    describe('handleMovePlayer', () => {
        let movePlayerData;
        beforeEach(() => {
            movePlayerData = {
                player,
                roomId: 'room1',
                path,
                grid,
            };
        });

        it('should return if the path is empty', async () => {
            movePlayerData.path.positions = [undefined, undefined];

            await gateway.handleMovePlayer(movePlayerData);

            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.PlayerStartedMoving);
            expect(server.emit).not.toHaveBeenCalledWith(ActiveGameEvents.PlayerStoppedMoving);
        });
        it('should emit PlayerStartedMoving and move the player correctly', async () => {
            await gateway.handleMovePlayer(movePlayerData);

            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.PlayerStartedMoving);
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.PlayerNextPosition, {
                player: movePlayerData.player,
                nextPosition: movePlayerData.path.positions[0],
            });
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.PlayerNextPosition, {
                player: movePlayerData.player,
                nextPosition: movePlayerData.path.positions[1],
            });
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.PlayerStoppedMoving);

            expect(movePlayerData.player.lastDirection).toBe(Directions.RIGHT);
        });

        it('should call movement delay and decreaseSpeed for each position', async () => {
            await gateway.handleMovePlayer(movePlayerData);

            expect(movementService.delay).toHaveBeenCalledTimes(2);
            expect(movementService.decreaseSpeed).toHaveBeenCalledTimes(2);
        });
    });

    it('should set the last direction to LEFT when nextPosition.x < prevPosition.x', async () => {
        const data = {
            roomId: 'room1',
            player,
            path: {
                positions: [
                    { x: 1, y: 0 },
                    { x: 0, y: 0 },
                ],
            },
            grid,
        } as MovePlayer;

        jest.spyOn(movementService, 'delay').mockResolvedValue(null);

        await gateway.handleMovePlayer(data);

        expect(data.player.lastDirection).toBe(Directions.LEFT);
    });

    describe('handleEndTurn', () => {
        it('should emit TurnUpdate with the next player', () => {
            const nextPlayer = { id: 'player2' };
            const socketPayload: SocketPayload = { roomId: 'room1' };
            turnService.nextTurn = jest.fn().mockReturnValue(nextPlayer);

            gateway.handleEndTurn(socketPayload);

            expect(turnService.nextTurn).toHaveBeenCalledWith('room1');
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.TurnUpdate, { player: nextPlayer });
        });

        it('should log a warning if no active player is found', () => {
            const socketPayload = { roomId: 'room1' };

            gateway.handleEndTurn(socketPayload);

            expect(Logger.prototype.warn).toHaveBeenCalledWith('No active player found for room room1');
        });
    });
});
