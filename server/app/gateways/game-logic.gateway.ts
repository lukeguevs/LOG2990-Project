import { GameService } from '@app/services/action-logic/action-logic.service';
import { StartGameService } from '@app/services/start-game/start-game.service';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Grid, Player, Position } from '@common/interfaces';
import { ActiveGameEvents } from '@common/gateway-events';
import { TurnService } from '@app/services/game/turn-service';
import { GameRoomService } from '@app/services/game-room/game-room.service';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private readonly logger: Logger,
        private gameService: GameService,
        private startGameService: StartGameService,
        private gameRoomService: GameRoomService,
        private turnService: TurnService
    ) {}

    @SubscribeMessage(ActiveGameEvents.PlayerAction)
    handlePlayerAction(@MessageBody() data: { playerId: string; action: string }) {
        const result = this.gameService.processPlayerAction(data.playerId, data.action);
        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.ActionUpdate, result);
    }

    @SubscribeMessage(ActiveGameEvents.CombatAction)
    handleCombatAction(@MessageBody() data: { playerId: string; action: 'attack' | 'escape' }) {
        const result = this.gameService.processCombatAction(data.playerId, data.action);
        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.CombatUpdate, result);
    }

    @SubscribeMessage(ActiveGameEvents.MovePlayer)
    async handleMovePlayer(@MessageBody() data: { grid: Grid; player: Player; position: Position }) {
        const path = await this.gameService.getShortestPath(data.grid, data.player, data.position);
        this.server.to(this.startGameService.roomId).emit(ActiveGameEvents.PlayerPath, { player: data.player, path });
    }

    @SubscribeMessage(ActiveGameEvents.NextTurn)
    handleEndTurn(@MessageBody() data: { roomId: string }) {
        this.turnService.nextTurn(data.roomId);
        const currentPlayer = this.turnService.getCurrentTurn(data.roomId);

        if (!currentPlayer) {
            this.logger.warn(`No active player found for room ${data.roomId}`);
            return;
        }
        this.server.to(data.roomId).emit(ActiveGameEvents.TurnUpdate, {  player: currentPlayer });
    }

    // @SubscribeMessage(ActiveGameEvents.QuitGame)
    // handleQuitGame(@MessageBody() data: { roomId: string; playerId: string; playerOrder: Player[] }) {
    //     this.turnService.handlePlayerQuit(data.roomId, data.playerId, this.server);
    //     this.server.to(data.roomId).emit(ActiveGameEvents.QuitGame, { playerId: data.playerId});
    // }
}
