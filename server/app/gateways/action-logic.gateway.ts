import { GameService } from '@app/services/game-logic/action-logic.service';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
export class GameLogicGateway {
    @WebSocketServer()
    server: Server;

    constructor(private readonly gameService: GameService) {}

    @SubscribeMessage('playerAction')
    handlePlayerAction(@MessageBody() data: { playerId: string; action: string }) {
        const result = this.gameService.processPlayerAction(data.playerId, data.action);
        this.server.emit('gameUpdate', result);
    }

    @SubscribeMessage('combatAction')
    handleCombatAction(@MessageBody() data: { playerId: string; action: 'attack' | 'escape' }) {
        const result = this.gameService.processCombatAction(data.playerId, data.action);
        this.server.emit('combatUpdate', result);
    }
}
