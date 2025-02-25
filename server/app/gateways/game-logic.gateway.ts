import { GameService } from '@app/services/action-logic/action-logic.service';
import { StartGameService } from '@app/services/start-game/start-game.service';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameGateway {
    @WebSocketServer()
    private server: Server;

    constructor(
        private gameService: GameService,
        private startGameService: StartGameService,
        private readonly logger: Logger,
    ) {}


    @SubscribeMessage('start')
    handleGameStart(@MessageBody() roomId: string) {
        this.startGameService.initPlayers(roomId); 
        const map = this.startGameService.placePlayersOnSP();
        this.logger.log('map is sent:' + map);
        this.server.to(roomId).emit('gameStarted', map);
    }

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
}
