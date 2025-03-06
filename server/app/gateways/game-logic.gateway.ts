import { GameService } from '@app/services/action-logic/action-logic.service';
import { StartGameService } from '@app/services/start-game/start-game.service';
import { Injectable } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Grid, Player, Position } from '@common/interfaces';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private gameService: GameService,
        private startGameService: StartGameService,
    ) {}

    @SubscribeMessage('playerAction')
    handlePlayerAction(@MessageBody() data: { playerId: string; action: string }) {
        const result = this.gameService.processPlayerAction(data.playerId, data.action);
        this.server.to(this.startGameService.roomId).emit('gameUpdate', result);
    }

    @SubscribeMessage('combatAction')
    handleCombatAction(@MessageBody() data: { playerId: string; action: 'attack' | 'escape' }) {
        const result = this.gameService.processCombatAction(data.playerId, data.action);
        this.server.to(this.startGameService.roomId).emit('combatUpdate', result);
    }

    @SubscribeMessage('movePlayer')
    async handleMovePlayer(@MessageBody() data: { grid: Grid; player: Player; position: Position }) {
        const path = await this.gameService.getShortestPath(data.grid, data.player, data.position);
        this.server.to(this.startGameService.roomId).emit('playerPath', { player: data.player, path });
    }
}
