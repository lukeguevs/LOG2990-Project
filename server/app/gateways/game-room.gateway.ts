import { Injectable, Logger } from '@nestjs/common';
import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

enum GameRoomEvents {
    JoinGame = 'joinGame',
    CreateGame = 'createGame',
    CodeValidation = 'codeValidation',
    SelectAvatar = 'selectAvatar',
    AvatarUpdate = 'avatarUpdate',
}

interface RoomData {
    mapId: string;
    players: string[];
    selectedAvatars: Set<string>;
}
interface Player {
    id: string;
    name: string;
}

@WebSocketGateway({ cors: true })
@Injectable()
export class GameRoomGateway implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit {
    @WebSocketServer() private server: Server;
    private rooms: Map<string, RoomData> = new Map();

    constructor(private readonly logger: Logger) {}

    @SubscribeMessage(GameRoomEvents.CreateGame)
    handleCreateGame(client: Socket, payload: { gameId: string }, callback: (response: any) => void) {
    console.log('Received createGame event with payload:', payload);
        try {
            const roomId = this.generateUniqueRoomId();
            this.rooms.set(roomId, { players: [client.id], selectedAvatars: new Set(), mapId: payload.gameId });
            client.join(roomId);
            this.logger.log(`New room created: ${roomId} for game ${payload.gameId} by client ${client.id}`);
            const response = { success: true, message: 'Room created successfully', roomId: roomId };
            console.log('Sending createGame response:', response);
            client.emit('createGameResponse', response);
        } catch (error) {
            console.error('Error in handleCreateGame:', error);
            const errorResponse = { success: false, message: 'Failed to create room' };
            client.emit('createGameResponse', errorResponse);
        }
    }



    private generateUniqueRoomId(): string {
        let roomId: string;
        do {
            roomId = Math.floor(1000 + Math.random() * 9000).toString();
        } while (this.rooms.has(roomId));
        return roomId;
    }

    @SubscribeMessage(GameRoomEvents.JoinGame)
    handleJoinGame(client: Socket, payload: { code: string }): void {
        if (!this.rooms.has(payload.code)) {
            client.emit(GameRoomEvents.CodeValidation, { success: false, message: 'Room does not exist' });
            return;
        }

        const room = this.rooms.get(payload.code);

        if (room.players.includes(client.id)) {
            this.logger.log(`Client ${client.id} rejoined room ${payload.code}`);
            client.join(payload.code);
            client.emit(GameRoomEvents.CodeValidation, { success: true, message: 'Rejoined the room' });
        } else if (room.players.length >= 6) {
            client.emit(GameRoomEvents.CodeValidation, { success: false, message: 'Room is full' });
        } else {
            room.players.push(client.id);
            client.join(payload.code);
            this.logger.log(`Client ${client.id} joined existing room ${payload.code}`);
            this.logger.log(this.rooms.get(payload.code).players);
            client.emit(GameRoomEvents.CodeValidation, { success: true, message: 'Joined the room' });
        }
        this.server.to(payload.code).emit(GameRoomEvents.AvatarUpdate, {
            selectedAvatars: Array.from(room.selectedAvatars),
            players: room.players
        });
    }


    @SubscribeMessage(GameRoomEvents.SelectAvatar)
    handleSelectAvatar(client: Socket, payload: { avatarId: string, roomCode: string }): void {
        const room = this.rooms.get(payload.roomCode);
        if (!room) {
            client.emit(GameRoomEvents.AvatarUpdate, { error: 'Invalid room code' });
            return;
        }

        const isAvailable = this.checkAvatarAvailability(payload.avatarId, room);

        if (isAvailable) {
            room.selectedAvatars.add(payload.avatarId);
            this.server.to(payload.roomCode).emit(GameRoomEvents.AvatarUpdate, {
                avatarId: payload.avatarId,
                available: false,
                selectedAvatars: Array.from(room.selectedAvatars)
            });
        } else {
            client.emit(GameRoomEvents.AvatarUpdate, { error: 'Avatar not available' });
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
        this.removeClientFromRooms(client);
    }

    private checkAvatarAvailability(avatarId: string, room: RoomData): boolean {
        return !room.selectedAvatars.has(avatarId);
    }

    private removeClientFromRooms(client: Socket) {
        for (const [code, room] of this.rooms.entries()) {
            const index = room.players.indexOf(client.id);
            if (index !== -1) {
                room.players.splice(index, 1);
                if (room.players.length === 0) {
                    this.rooms.delete(code);
                }
                // You might want to also remove the avatar selected by this client
                // This would require keeping track of which client selected which avatar
            }
        }
    }
}
