import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { TurnService } from '@app/services/turns/turn-service';
import { MOVEMENT_DELAY } from '@common/constants';
import { CombatResults, Directions } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { BoardCell, CombatAction, MovePlayer, PlayerAction, SocketPayload, ToggleDoor } from '@common/interfaces';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { VirtualPlayerService } from '@app/services/virtual-player/virtual-player.service';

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
        private virtualPlayerService: VirtualPlayerService,
    ) {}

    @SubscribeMessage(ActiveGameEvents.CombatStarted)
    handlePlayerAction(@MessageBody() data: PlayerAction) {
        this.logger.log(`Combat Started by: ${data.playerId}`);
        const result = this.combatService.handleStartCombat(data.playerId, data.roomId, data.target);
        if (result.message === 'No target found') return;
        this.server.to(data.roomId).emit(ActiveGameEvents.CombatInitiated, result);
    }

    @SubscribeMessage(ActiveGameEvents.CombatAction)
    handleCombatAction(@MessageBody() data: CombatAction) {
        this.logger.log(`Action for attacking player: ${data.action}`);
        const result = this.combatService.processCombatAction(data.action, data.roomId);
        this.server.to(data.roomId).emit(ActiveGameEvents.CombatUpdate, result);
        if ('gameState' in result) {
            const room = this.gameRoomService.rooms.get(data.roomId);
            if (result.gameState?.combat === undefined) {
                const player = result.gameState.players[1];
                const nextPosition =
                    player.position === player.startingPoint
                        ? player.startingPoint
                        : this.combatService.findNextPlayerPosition(player.startingPoint, data.roomId);
                this.server.to(data.roomId).emit(ActiveGameEvents.PlayerNextPosition, { player, nextPosition });
                if (room) {
                    const playerIndex = room.players.findIndex((p) => p.id === player.id);
                    if (playerIndex !== -1) {
                        room.players[playerIndex].position = nextPosition;
                    }
                    if (room.currentTurn && room.currentTurn.type) {
                        this.handleEndTurn({ roomId: data.roomId });
                    }
                }
                return;
            }
            if (result.message === CombatResults.ESCAPE_SUCCEEDED && room.currentTurn && room.currentTurn.type) {
                this.handleEndTurn({ roomId: data.roomId });
            }
        }
    }

    @SubscribeMessage(ActiveGameEvents.ToggledDoor)
    handleDoorToggle(@MessageBody() data: ToggleDoor) {
        this.logger.log(`Door toggled at: ${data.position}`);
        this.server.to(data.roomId).emit(ActiveGameEvents.DoorUpdate, data);
    }

    @SubscribeMessage(ActiveGameEvents.MovePlayer)
    async handleMovePlayer(@MessageBody() data: MovePlayer) {
        const movingPlayer = data.player;
        let nextPosition;

        this.server.to(data.roomId).emit(ActiveGameEvents.PlayerStartedMoving);

        for (let i = 0; i < data.path.positions.length; i++) {
            nextPosition = data.path.positions[i];
            const prevPosition = i > 0 ? data.path.positions[i - 1] : movingPlayer.position;
            movingPlayer.position = prevPosition;

            if (!nextPosition || !prevPosition) return;

            if (nextPosition.x > prevPosition.x) movingPlayer.lastDirection = Directions.RIGHT;
            else if (nextPosition.x < prevPosition.x) movingPlayer.lastDirection = Directions.LEFT;

            const tile = data.grid.board[nextPosition.x][nextPosition.y];

            await this.movementService.delay(MOVEMENT_DELAY);

            this.server.to(data.roomId).emit(ActiveGameEvents.PlayerNextPosition, {
                player: movingPlayer,
                nextPosition,
            });

            movingPlayer.position = nextPosition;
            this.movementService.decreaseSpeed(movingPlayer, data.grid, nextPosition);
            if (tile.item.name !== '' && !tile.item.name.includes('StartingPoint')) {
                break;
            }
        }

        const playerInRoom = this.gameRoomService.getPlayers(data.roomId).find((player) => player.id === movingPlayer.id);
        if (playerInRoom) {
            playerInRoom.position = nextPosition;
        }

        this.server.to(data.roomId).emit(ActiveGameEvents.PlayerStoppedMoving, { itemPosition: nextPosition, playerId: movingPlayer.id });
    }

    @SubscribeMessage(ActiveGameEvents.NextTurn)
    handleEndTurn(@MessageBody() data: SocketPayload) {
        const currentPlayer = this.turnService.nextTurn(data.roomId);
        if (!currentPlayer) {
            this.logger.warn(`No active player found for room ${data.roomId}`);
            return;
        }
        if (currentPlayer.type) {
            this.server.to(data.roomId).emit(ActiveGameEvents.MapRequest);
            this.virtualPlayerService.turnAction(data.roomId, currentPlayer);
        }
        this.server.to(data.roomId).emit(ActiveGameEvents.TurnUpdate, { player: currentPlayer });
    }

    @SubscribeMessage(ActiveGameEvents.MapRequest)
    handleMapRequest(@MessageBody() data: { roomId: string; map: BoardCell[][] }) {
        this.gameRoomService.rooms.get(data.roomId).map.board = data.map;
    }
}
