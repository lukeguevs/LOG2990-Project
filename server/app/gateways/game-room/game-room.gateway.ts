import { Injectable, Logger } from '@nestjs/common';
import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ActiveGameEvents, GameRoomEvents } from '@common/gateway-events';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { KickPayload, PlayerDisconnect, SocketPayload, VirtualPlayerPayload } from '@common/interfaces';
import { TurnService } from '@app/services/game/turn-service';
import { TimerService } from '@app/services/time/time.service';
import { mockRoom } from '@common/constants.spec';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameRoomGateway implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit {
    @WebSocketServer()
    private server: Server;

    constructor(
        private readonly logger: Logger,
        private gameRoomService: GameRoomService,
        private turnService: TurnService,
        private timerService: TimerService,
    ) {}
    @SubscribeMessage(GameRoomEvents.JoinGame)
    handleJoinGame(client: Socket, payload: SocketPayload): void {
        const room = this.gameRoomService.hasRoom(payload.roomId);
        if (room) {
            client.join(payload.roomId);
            this.broadcastAvatarUpdate(payload.roomId);
        }
    }
    @SubscribeMessage(GameRoomEvents.AvatarUpdate)
    handleAvatarUpdate(client: Socket, payload: SocketPayload) {
        this.broadcastAvatarUpdate(payload.roomId);
    }
    @SubscribeMessage(GameRoomEvents.RoomUpdate)
    handleRoomUpdate(client: Socket, payload: SocketPayload) {
        this.logger.log(this.gameRoomService.rooms.get(payload.roomId));
        this.broadcastRoomUpdate(payload.roomId);
    }
    @SubscribeMessage(GameRoomEvents.KickPlayer)
    handleKickPlayer(client: Socket, payload: KickPayload) {
        if (this.gameRoomService.hasRoom(payload.roomId)) {
            const isKicked = this.gameRoomService.kickPlayer(payload.roomId, payload.player);
            if (isKicked) {
                const playerSocket = this.server.sockets.sockets.get(payload.player);
                if (playerSocket) {
                    playerSocket.leave(payload.roomId);
                    playerSocket.emit(GameRoomEvents.KickUpdate, { message: 'Vous avez été retiré de la partie' });
                }
                this.broadcastRoomUpdate(payload.roomId);
                this.broadcastAvatarUpdate(payload.roomId);
                this.logger.log(`Player ${payload.player} kicked from room ${payload.roomId}`);
            }
        }
    }
    @SubscribeMessage(GameRoomEvents.ToggleLock)
    handleToggleLock(client: Socket, payload: SocketPayload) {
        if (this.gameRoomService.hasRoom(payload.roomId)) {
            const isLocked = this.gameRoomService.toggleLock(payload.roomId);
            this.server.to(payload.roomId).emit(GameRoomEvents.ToggleLock, { isLocked });
        }
    }
    @SubscribeMessage(GameRoomEvents.AddVirtualPlayer)
    handleAddVirtualPlayer(client: Socket, payload: VirtualPlayerPayload) {
        if (this.gameRoomService.hasRoom(payload.roomId)) {
            this.gameRoomService.addVirtualPlayer(payload.roomId, payload.type);
        }
        this.broadcastRoomUpdate(payload.roomId);
        this.broadcastAvatarUpdate(payload.roomId);
    }

    @SubscribeMessage(GameRoomEvents.StartGame)
    handleStartGame(client: Socket, payload: SocketPayload) {
        if (this.gameRoomService.hasRoom(payload.roomId)) {
            const room = this.gameRoomService.rooms.get(payload.roomId);

            if (room && room.players.length > 0) {
                this.turnService.rooms.set(payload.roomId, JSON.parse(JSON.stringify(room)));
                this.turnService.setFirstTurn(payload.roomId, room.players[0]);
                this.timerService.startTimer(payload.roomId, this.server);
                this.server.to(payload.roomId).emit(GameRoomEvents.StartGame);
                this.server.to(payload.roomId).emit(ActiveGameEvents.TurnUpdate, { player: room.players[0] });
            }
        }
    }

    afterInit() {
        this.logger.log('GameRoom WebSocket Gateway initialized');
    }
    handleConnection(client: Socket) {
        this.logger.log(`Client connected: ${client.id}`);
    }
    handleDisconnect(client: Socket) {
        this.logger.log(`Client disconnected: ${client.id}`);
        const roomId = this.turnService.findRoomFromClient(client.id);
        if (roomId) {
            this.turnService.handlePlayerQuit(roomId, client.id, this.server);
            return;
        }
        const player: PlayerDisconnect = this.gameRoomService.removeClientFromRooms(client);
        if (player.roomId) {
            if (player.isHost) {
                client.broadcast.to(player.roomId).emit(GameRoomEvents.KickUpdate, { message: "L'hôte a quitté la partie" });
                this.gameRoomService.removeRoom(player.roomId);
            } else {
                this.broadcastRoomUpdate(player.roomId);
                this.broadcastAvatarUpdate(player.roomId);
            }
        }
    }
    private broadcastRoomUpdate(roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        if (room) {
            this.server.to(roomId).emit(GameRoomEvents.RoomUpdate, {
                players: room.players,
                playerMin: room.playerMin,
                playerMax: room.playerMax,
                isLocked: room.isLocked,
            });
        }
    }
    private broadcastAvatarUpdate(roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        if (room) {
            this.server.to(roomId).emit(GameRoomEvents.AvatarUpdate, {
                selectedAvatars: Array.from(room.selectedAvatars),
            });
        }
    }
}
