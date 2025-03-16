import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { TurnService } from '@app/services/turns/turn-service';
import { MOVEMENT_DELAY } from '@common/constants';
import { Directions, TileTypes } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatAction, MovePlayer, PlayerAction, SocketPayload } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameLocigGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private combatService: CombatService,
        private movementService: MovementService,
        private readonly logger: Logger,
        private turnService: TurnService,
    ) {}

    @SubscribeMessage(ActiveGameEvents.CombatStarted)
    handlePlayerAction(@MessageBody() data: PlayerAction) {
        this.logger.log(`Combat Started by: ${data.playerId}`);
        const result = this.combatService.handleStartCombat(data.playerId, data.roomId, data.targetPosition);
        this.server.to(data.roomId).emit(ActiveGameEvents.CombatInitiated, result);
    }

    @SubscribeMessage(ActiveGameEvents.CombatAction)
    handleCombatAction(@MessageBody() data: CombatAction) {
        this.logger.log(`Action for attacking player: ${data.action}`);
        const result = this.combatService.processCombatAction(data.action, data.roomId);
        this.server.to(data.roomId).emit(ActiveGameEvents.CombatUpdate, result);
    }

    @SubscribeMessage(ActiveGameEvents.ToggledDoor)
    handleDoorToggle(@MessageBody() data: { position:Position, newState: TileTypes }) {
        this.logger.log(`Door toggled at: ${data.position}`);
        this.server.emit('doorUpdated', data);
    }

    @SubscribeMessage(ActiveGameEvents.MovePlayer)
    async handleMovePlayer(@MessageBody() data: MovePlayer) {
        const movingPlayer = data.player;

        this.server.to(data.roomId).emit(ActiveGameEvents.PlayerStartedMoving);

        for (let i = 0; i < data.path.positions.length; i++) {
            const nextPosition = data.path.positions[i];
            const prevPosition = i > 0 ? data.path.positions[i - 1] : movingPlayer.position;
            movingPlayer.position = prevPosition;

            if (!nextPosition || !prevPosition) return;

            if (nextPosition.x > prevPosition.x) movingPlayer.lastDirection = Directions.RIGHT;
            else if (nextPosition.x < prevPosition.x) movingPlayer.lastDirection = Directions.LEFT;

            await this.movementService.delay(MOVEMENT_DELAY);

            this.server.to(data.roomId).emit(ActiveGameEvents.PlayerNextPosition, { player: movingPlayer, nextPosition });
            movingPlayer.position = nextPosition;
            this.movementService.decreaseSpeed(movingPlayer, data.grid, nextPosition);
        }

        this.server.to(data.roomId).emit(ActiveGameEvents.PlayerStoppedMoving);
    }

    @SubscribeMessage(ActiveGameEvents.NextTurn)
    handleEndTurn(@MessageBody() data: SocketPayload) {
        const currentPlayer = this.turnService.nextTurn(data.roomId);
        if (!currentPlayer) {
            this.logger.warn(`No active player found for room ${data.roomId}`);
            return;
        }
        this.server.to(data.roomId).emit(ActiveGameEvents.TurnUpdate, { player: currentPlayer });
    }
}
