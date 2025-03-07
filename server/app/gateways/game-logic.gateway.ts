import { GameService } from '@app/services/action-logic/action-logic.service';
import { StartGameService } from '@app/services/start-game/start-game.service';
import { Injectable } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Grid, Player, Position } from '@common/interfaces';
import { GameRoomEvents } from '@common/gateway-events';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private gameService: GameService,
        private startGameService: StartGameService,
    ) {}

    @SubscribeMessage(GameRoomEvents.PlayerAction)
    handlePlayerAction(@MessageBody() data: { playerId: string; action: string }) {
        const result = this.gameService.processPlayerAction(data.playerId, data.action);
        this.server.to(this.startGameService.roomId).emit('gameUpdate', result);
    }

    @SubscribeMessage(GameRoomEvents.CombatAction)
    handleCombatAction(@MessageBody() data: { playerId: string; action: 'attack' | 'escape' }) {
        const result = this.gameService.processCombatAction(data.playerId, data.action);
        this.server.to(this.startGameService.roomId).emit('combatUpdate', result);
    }

    @SubscribeMessage(GameRoomEvents.MovePlayer)
    async handleMovePlayer(@MessageBody() data: { grid: Grid; player: Player; position: Position }) {
        const path = await this.gameService.getShortestPath(data.grid, data.player, data.position);
        this.server.to(this.startGameService.roomId).emit('playerPath', { player: data.player, path });
    }
}
