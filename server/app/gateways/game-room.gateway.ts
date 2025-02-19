import { Injectable, Logger } from '@nestjs/common';
import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Player, VirtualPlayerTypes } from '@common/interfaces';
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

    @SubscribeMessage(GameRoomEvents.CreateGame)
    async handleCreateGame(client: Socket, payload: { gameId: string }) {
        try {
            const roomId = await this.gameRoomService.createGameRoom(payload.gameId, client.id);
            client.join(roomId);
            this.logger.log(`New room created: ${roomId} for game ${payload.gameId} by client ${client.id}`);
            const response = { success: true, message: 'Room created successfully', roomId };
            client.emit(GameRoomEvents.CreateGame, response);
        } catch (error) {
            const errorResponse = { success: false, message: 'Failed to create room' };
            client.emit(GameRoomEvents.CreateGame, errorResponse);
        }
    }
    @SubscribeMessage(GameRoomEvents.JoinGame)
    handleJoinGame(client: Socket, payload: { roomId: string }): void {
        const room = this.gameRoomService.hasRoom(payload.roomId);
        if (!room) {
            client.emit(GameRoomEvents.CodeValidation, { success: false, message: "La partie n'existe pas" });
            return;
        }
        const hasJoined = this.gameRoomService.joinGameRoom(payload.roomId, client.id);

        if (!hasJoined) {
            client.emit(GameRoomEvents.CodeValidation, { success: false, message: 'la partie est verrouillée' });
        } else {
            client.join(payload.roomId);
            this.logger.log(`Client ${client.id} joined existing room ${payload.roomId}`);
            client.emit(GameRoomEvents.CodeValidation, { success: true, message: 'joint la partie' });
            this.broadcastAvatarUpdate(payload.roomId);
        }
    }
    @SubscribeMessage(GameRoomEvents.SelectAvatar)
    handleSelectAvatar(client: Socket, payload: { roomId: string; player: Player }): void {
        if (!this.gameRoomService.hasRoom(payload.roomId)) {
            client.emit(GameRoomEvents.SelectAvatar, { success: false, message: "La partie n'existe pas" });
            return;
        }
        const isLocked = this.gameRoomService.isLocked(payload.roomId);
        if (!isLocked) {
            const player = this.gameRoomService.selectAvatar(payload.roomId, client.id, payload.player);
            if (player) {
                client.emit(GameRoomEvents.SelectAvatar, { success: true, id: player.id, name: player.name });
                this.broadcastRoomUpdate(payload.roomId);
                this.broadcastAvatarUpdate(payload.roomId);
                client.emit(GameRoomEvents.SelectAvatar, {
                    success: false,
                    message: "Vous n'êtes pas dans cette partie",
                });
            } else {
                client.emit(GameRoomEvents.SelectAvatar, { success: false, message: "L'avatar est déjà pris!" });
            }
        } else {
            client.emit(GameRoomEvents.SelectAvatar, { success: false, message: 'La partie est verrouillée' });
        }
    }
    @SubscribeMessage(GameRoomEvents.AvatarUpdate)
    handleAvatarUpdate(client: Socket, payload: { roomId: string }) {
        if (this.gameRoomService.hasRoom(payload.roomId)) {
            const selectedAvatars = this.gameRoomService.getSelectedAvatars(payload.roomId);
            this.server.to(payload.roomId).emit(GameRoomEvents.AvatarUpdate, { selectedAvatars });
        }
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
                this.server.to(roomId).emit(GameRoomEvents.KickUpdate, { message: "L'hôte a quitté la partie" });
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
