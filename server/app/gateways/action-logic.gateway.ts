import { GameService } from '@app/services/game-logic/action-logic.service';
import { Injectable } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameGateway {
    @WebSocketServer()
    private server: Server;

    constructor(private gameService: GameService) {}

    @SubscribeMessage('start')
    handleGameStart(@MessageBody() roomId: string) {
        this.gameService.getPlayers(roomId); 
        this.server.to(roomId).emit('gameStarted', { message: 'The game has started!' });
    }

    @SubscribeMessage('playerAction')
    handlePlayerAction(@MessageBody() data: { playerId: string; action: string }) {
        const result = this.gameService.processPlayerAction(data.playerId, data.action);
        this.server.to(this.gameService.roomId).emit('gameUpdate', result);
    }

    @SubscribeMessage('combatAction')
    handleCombatAction(@MessageBody() data: { playerId: string; action: 'attack' | 'escape' }) {
        const result = this.gameService.processCombatAction(data.playerId, data.action);
        this.server.to(this.gameService.roomId).emit('combatUpdate', result);
    }
}
