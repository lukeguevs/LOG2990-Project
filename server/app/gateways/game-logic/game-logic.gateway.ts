import { GameService } from '@app/services/action-logic/action-logic.service';
import { StartGameService } from '@app/services/start-game/start-game.service';
import { Injectable } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { CombatAction, MovePlayer, PlayerAction } from '@common/interfaces';
import { ActiveGameEvents } from '@common/gateway-events';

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
        const path = await this.gameService.getShortestPath(data.grid, data.player, data.position);
        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.PlayerPath, { player: data.player, path });
    }
}
