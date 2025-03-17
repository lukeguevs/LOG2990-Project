import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { TurnService } from '@app/services/turns/turn-service';
import { Directions } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { Grid, MovePlayer, Path, Player, SocketPayload } from '@common/interfaces';
import { Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { GameLogicGateway } from './game-logic.gateway';

describe('GameLogicGateway', () => {
    let gateway: GameLogicGateway;
    let movementService: MovementService;
    let turnService: TurnService;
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
                        // Mock methods of CombatService if needed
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
                    provide: TurnService,
                    useValue: {
                        nextTurn: jest.fn(),
                    },
                },
                Logger,
            ],
        }).compile();

        gateway = module.get<GameLogicGateway>(GameLogicGateway);
        movementService = module.get<MovementService>(MovementService);
        turnService = module.get<TurnService>(TurnService);
        server = { to: jest.fn().mockReturnThis(), emit: jest.fn() } as unknown as Server;
        gateway.server = server;
        jest.spyOn(Logger.prototype, 'warn').mockImplementation(jest.fn());

        player = { id: 'player1', isHost: true, position: { x: 0, y: 0 }, lastDirection: Directions.RIGHT };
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

    describe('handleMovePlayer', () => {
        it('should emit PlayerStartedMoving and move the player correctly', async () => {
            const movePlayerData: MovePlayer = {
                player,
                roomId: 'room1',
                path,
                grid,
            };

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
            const movePlayerData: MovePlayer = {
                player,
                roomId: 'room1',
                path,
                grid,
            };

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
