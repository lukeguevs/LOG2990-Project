import { ActiveGameService } from '@app/services/active-game/active-game.service';
import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { TurnService } from '@app/services/turns/turn-service';
import { MOVEMENT_DELAY } from '@common/constants';
import { Directions, ItemTypes } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatAction, Grid, MovePlayer, PlayerAction, SocketPayload, ToggleDoor } from '@common/interfaces';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameLogicGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private gameRoomService: GameRoomService,
        private combatService: CombatService,
        private movementService: MovementService,
        private readonly logger: Logger,
        private turnService: TurnService,
        private activeGameService: ActiveGameService,
    ) {}

    @SubscribeMessage(ActiveGameEvents.CombatStarted)
    handlePlayerAction(@MessageBody() data: PlayerAction) {
        this.logger.log(`Combat Started by: ${data.playerId}`);
        const result = this.combatService.handleStartCombat(data.playerId, data.roomId, data.target);
        this.server.to(data.roomId).emit(ActiveGameEvents.CombatInitiated, result);
    }

    @SubscribeMessage(ActiveGameEvents.CombatAction)
    handleCombatAction(@MessageBody() data: CombatAction) {
        this.logger.log(`Action for attacking player: ${data.action}`);

        const result = this.combatService.processCombatAction(data.action, data.roomId);
        this.server.to(data.roomId).emit(ActiveGameEvents.CombatUpdate, result);
        if ('gameState' in result) {
            if (result.gameState?.combat === undefined) {
                const player = result.gameState.players[1];
                const nextPosition =
                    player.position === player.startingPoint
                        ? player.startingPoint
                        : this.combatService.findNextPlayerPosition(player.startingPoint, data.roomId);
                this.server.to(data.roomId).emit(ActiveGameEvents.PlayerNextPosition, { player, nextPosition });
            }
        }
    }

    @SubscribeMessage(ActiveGameEvents.ToggledDoor)
    handleDoorToggle(@MessageBody() data: ToggleDoor) {
        this.logger.log(`Door toggled at: ${data.position}`);
        const room = this.gameRoomService.rooms.get(data.roomId);

        if (!room.globalStats.doorsUsed.some((tile) => tile.x === data.position.x && tile.y === data.position.y)) {
            room.globalStats.doorsUsed.push(data.position);
        }

        this.server.to(data.roomId).emit(ActiveGameEvents.DoorUpdate, data);
    }

    @SubscribeMessage(ActiveGameEvents.MovePlayer)
    async handleMovePlayer(@MessageBody() data: MovePlayer) {
        const movingPlayer = data.player;
        let playerInRoom;
        let nextPosition;

        this.server.to(data.roomId).emit(ActiveGameEvents.PlayerStartedMoving);

        for (let i = 0; i < data.path.positions.length; i++) {
            const room = this.gameRoomService.rooms.get(data.roomId);
            if (!room) return;
            playerInRoom = room.players.find((player) => player.id === movingPlayer.id);

            nextPosition = data.path.positions[i];
            const tile = data.grid.board[nextPosition.x][nextPosition.y];
            const prevPosition = i > 0 ? data.path.positions[i - 1] : movingPlayer.position;
            movingPlayer.position = prevPosition;

            if (nextPosition.x > prevPosition.x) movingPlayer.lastDirection = Directions.RIGHT;
            else if (nextPosition.x < prevPosition.x) movingPlayer.lastDirection = Directions.LEFT;

            await this.movementService.delay(MOVEMENT_DELAY);

            if (!room || !playerInRoom) {
                this.server.to(data.roomId).emit(ActiveGameEvents.PlayerDisconnect, { playerId: movingPlayer.id });
                break;
            }
            
            this.server.to(data.roomId).emit(ActiveGameEvents.PlayerNextPosition, { player: movingPlayer, nextPosition });
            
            movingPlayer.position = nextPosition;
            this.movementService.decreaseSpeed(movingPlayer, data.grid, nextPosition);
            this.activeGameService.setTilesVisitedPercentage(room, playerInRoom, nextPosition, data.grid);

            if (tile.item.name !== '' && !tile.item.name.includes(ItemTypes.STARTING_POINT)) {
                if (tile.item.name.includes(ItemTypes.FLAG)) {
                    if (!room.globalStats.flagHolders.some((player) => player.id === movingPlayer.id)) {
                        room.globalStats.flagHolders.push(movingPlayer);
                    }
                }
                playerInRoom.playerStats.nItemsCollected++;
                break;
            }
        }
        
        if (playerInRoom) {
            playerInRoom.position = nextPosition;
        }
        
        this.server.to(data.roomId).emit(ActiveGameEvents.PlayerStoppedMoving);
    }

    @SubscribeMessage(ActiveGameEvents.NextTurn)
    handleEndTurn(@MessageBody() data: SocketPayload) {
        const room = this.gameRoomService.rooms.get(data.roomId);
        if (!room) return;
        
        const currentPlayer = this.turnService.nextTurn(data.roomId);
        if (!currentPlayer) {
            this.logger.warn(`No active player found for room ${data.roomId}`);
            return;
        }
        room.globalStats.totalTurns++;
        this.server.to(data.roomId).emit(ActiveGameEvents.TurnUpdate, { player: currentPlayer });
    }

    @SubscribeMessage(ActiveGameEvents.FetchStats)
    handleEndGame(@MessageBody() data: { roomId: string; grid: Grid }) {
        const room = this.gameRoomService.rooms.get(data.roomId);
        if (!room) return;

        const players = room.players;
        const allPlayers = room.disconnectedPlayers?.length > 0 
                            ? [...players, ...room.disconnectedPlayers] 
                            : [...players];
                            
        this.activeGameService.setGlobalStats(data.grid, room);

        this.server.to(data.roomId).emit(ActiveGameEvents.GameEnded, { players: allPlayers, globalStats: room.globalStats });
    }
}
