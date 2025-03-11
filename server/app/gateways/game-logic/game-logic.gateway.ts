import { GameService } from '@app/services/action-logic/action-logic.service';
import { StartGameService } from '@app/services/start-game/start-game.service';
import { MOVEMENT_DELAY } from '@common/constants';
import { Directions } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatAction, MovePlayer, PlayerAction } from '@common/interfaces';
import { Injectable } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private gameService: GameService,
        private startGameService: StartGameService,
    ) {}

    @SubscribeMessage(ActiveGameEvents.PlayerAction)
    handlePlayerAction(@MessageBody() data: PlayerAction) {
        const result = this.gameService.processPlayerAction(data.playerId, data.action);
        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.ActionUpdate, result);
    }

    @SubscribeMessage(ActiveGameEvents.CombatAction)
    handleCombatAction(@MessageBody() data: CombatAction) {
        const result = this.gameService.processCombatAction(data.playerId, data.action);
        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.CombatUpdate, result);
    }

    @SubscribeMessage(ActiveGameEvents.MovePlayer)
    async handleMovePlayer(@MessageBody() data: MovePlayer) {
        const movingPlayer = data.player;

        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.PlayerStartedMoving);

        for (let i = 0; i < data.path.positions.length; i++) {
            const nextPosition = data.path.positions[i];
            const prevPosition = i > 0 ? data.path.positions[i - 1] : movingPlayer.position;
            movingPlayer.position = prevPosition;

            if (!nextPosition || !prevPosition) return;

            if (nextPosition.x > prevPosition.x) movingPlayer.lastDirection = Directions.RIGHT;
            else if (nextPosition.x < prevPosition.x) movingPlayer.lastDirection = Directions.LEFT;

            await this.gameService.delay(MOVEMENT_DELAY);

            this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.PlayerNextPosition, { player: movingPlayer, nextPosition });
            movingPlayer.position = nextPosition;
            this.gameService.decreaseSpeed(movingPlayer, data.grid, nextPosition);
        }

        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.PlayerStoppedMoving);
    }
}
