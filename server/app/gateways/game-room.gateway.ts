import { Injectable, Logger } from '@nestjs/common';
import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { VirtualPlayerTypes } from '@common/interfaces';
import { GameRoomEvents } from '@common/gateway-events';
import { GameRoomService } from '@app/services/game-room/game-room.service';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameRoomGateway implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit {
    @WebSocketServer()
    private server: Server;

    constructor(
        private readonly logger: Logger,
        private gameRoomService: GameRoomService,
    ) {}
    @SubscribeMessage(GameRoomEvents.JoinGame)
    handleJoinGame(client: Socket, payload: { roomId: string }): void {
        const room = this.gameRoomService.hasRoom(payload.roomId);
        if (room) {
            client.join(payload.roomId);
            this.broadcastAvatarUpdate(payload.roomId);
        }
    }
    @SubscribeMessage(GameRoomEvents.AvatarUpdate)
    handleAvatarUpdate(client: Socket, payload: { roomId: string }) {
        this.broadcastAvatarUpdate(payload.roomId);
    }
    @SubscribeMessage(GameRoomEvents.RoomUpdate)
    handleRoomUpdate(client: Socket, payload: { roomId: string }) {
        this.logger.log(this.gameRoomService.rooms.get(payload.roomId));
        this.broadcastRoomUpdate(payload.roomId);
    }
    @SubscribeMessage(GameRoomEvents.KickPlayer)
    handleKickPlayer(client: Socket, payload: { player: string; roomId: string }) {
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
    handleToggleLock(client: Socket, payload: { roomId: string }) {
        if (this.gameRoomService.hasRoom(payload.roomId)) {
            const isLocked = this.gameRoomService.toggleLock(payload.roomId);
            this.server.to(payload.roomId).emit(GameRoomEvents.ToggleLock, { isLocked });
        }
    }
    @SubscribeMessage(GameRoomEvents.AddVirtualPlayer)
    handleAddVirtualPlayer(client: Socket, payload: { roomId: string; type: VirtualPlayerTypes }) {
        if (this.gameRoomService.hasRoom(payload.roomId)) {
            this.gameRoomService.addVirtualPlayer(payload.roomId, payload.type);
        }
        this.broadcastRoomUpdate(payload.roomId);
        this.broadcastAvatarUpdate(payload.roomId);
    }
    @SubscribeMessage(GameRoomEvents.StartGame)
    handleStartGame(client: Socket, payload: { roomId: string }) {
        if (this.gameRoomService.hasRoom(payload.roomId)) {
            this.server.to(payload.roomId).emit(GameRoomEvents.StartGame);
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
        const { isHost, roomId } = this.gameRoomService.removeClientFromRooms(client);
        if (roomId) {
            if (isHost) {
                client.broadcast.to(roomId).emit(GameRoomEvents.KickUpdate, { message: "L'hôte a quitté la partie" });
                this.gameRoomService.removeRoom(roomId);
            } else {
                this.broadcastRoomUpdate(roomId);
                this.broadcastAvatarUpdate(roomId);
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
