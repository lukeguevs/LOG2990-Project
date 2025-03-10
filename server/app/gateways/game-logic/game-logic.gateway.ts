import { GameService } from '@app/services/action-logic/action-logic.service';
import { StartGameService } from '@app/services/start-game/start-game.service';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { CombatAction, MovePlayer, PlayerAction } from '@common/interfaces';
import { ActiveGameEvents } from '@common/gateway-events';
import { TurnService } from '@app/services/turns/turn-service';
import { TimerService } from '@app/services/time/time.service';
import { TURN_DELAY, TURN_DELAY_MILLISECONDS } from '@common/constants';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private readonly logger: Logger,
        private gameService: GameService,
        private startGameService: StartGameService,
        private turnService: TurnService,
        private timerService: TimerService,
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
        const path = await this.gameService.getShortestPath(data.grid, data.player, data.position);
        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.PlayerPath, { player: data.player, path });
    }

    @SubscribeMessage(ActiveGameEvents.NextTurn)
    handleEndTurn(@MessageBody() data: { roomId: string }) {
        this.timerService.resetTimer(data.roomId, this.server, TURN_DELAY);

        setTimeout(() => {
            this.turnService.nextTurn(data.roomId, this.server);
        }, TURN_DELAY_MILLISECONDS);

        if (!this.turnService.getCurrentTurn(data.roomId)) {
            this.logger.warn(`No active player found for room ${data.roomId}`);
            return;
        }
        this.server.to(data.roomId).emit(ActiveGameEvents.TurnUpdate, { player: this.turnService.getCurrentTurn(data.roomId) });
    }
}
