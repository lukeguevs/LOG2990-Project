import { GameService } from '@app/services/action-logic/action-logic.service';
import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { StartGameService } from '@app/services/start-game/start-game.service';
import { TurnService } from '@app/services/turns/turn-service';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatAction, MovePlayer, PlayerAction } from '@common/interfaces';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Socket } from 'dgram';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private combatService: CombatService,
        private startGameService: StartGameService,
        private gameService : GameService,
        private readonly logger: Logger,
        private turnService: TurnService,
    ) {}

    @SubscribeMessage(ActiveGameEvents.CombatStarted)
    handlePlayerAction(@MessageBody() data: PlayerAction) {
        this.logger.log(`Action for player: ${data.playerId}`)
        const result = this.combatService.processPlayerAction(data.playerId, data.action);
        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.CombatInitiated, result);
    }

    @SubscribeMessage(ActiveGameEvents.CombatAction)
    handleCombatAction(@MessageBody() data: CombatAction) {
        const result = this.combatService.processCombatAction(data.playerId, data.action);
        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.CombatUpdate, result);
    }

    @SubscribeMessage(ActiveGameEvents.MovePlayer)
    async handleMovePlayer(@MessageBody() data: MovePlayer) {
        const path = await this.gameService.getShortestPath(data.grid, data.player, data.position);
        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.PlayerPath, { player: data.player, path });
    }

    @SubscribeMessage(ActiveGameEvents.NextTurn)
    handleEndTurn(@MessageBody() data: { roomId: string }) {
        const currentPlayer = this.turnService.nextTurn(data.roomId);
        if (!currentPlayer) {
            this.logger.warn(`No active player found for room ${data.roomId}`);
            return;
        }
        this.server.to(data.roomId).emit(ActiveGameEvents.TurnUpdate, { player: currentPlayer });
    }
}
