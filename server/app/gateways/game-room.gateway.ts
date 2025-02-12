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
    players: Player[];
    selectedAvatars: Set<string>;
}
interface Player {
    id: string;
    name: string;
    avatar?: string;
}

@WebSocketGateway({ cors: true })
@Injectable()
export class GameRoomGateway implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit {
    @WebSocketServer() private server: Server;
    private rooms: Map<string, RoomData> = new Map();

    constructor(private readonly logger: Logger) {}

    @SubscribeMessage(GameRoomEvents.CreateGame)
    handleCreateGame(client: Socket, payload: { gameId: string }) {
        try {
            const roomId = this.generateUniqueRoomId();
            this.rooms.set(roomId, {
                players: [{ id: client.id, name: '' }],
                selectedAvatars: new Set(),
                mapId: payload.gameId
            });
            client.join(roomId);
            this.logger.log(`New room created: ${roomId} for game ${payload.gameId} by client ${client.id}`);
            const response = { success: true, message: 'Room created successfully', roomId: roomId };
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

        const existingPlayer = room.players.find(player => player.id === client.id);
        if (existingPlayer) {
            this.logger.log(`Client ${client.id} rejoined room ${payload.code}`);
            client.join(payload.code);
            client.emit(GameRoomEvents.CodeValidation, { success: true, message: 'Rejoined the room' });
        } else if (room.players.length >= 6) {
            client.emit(GameRoomEvents.CodeValidation, { success: false, message: 'Room is full' });
        } else {
            room.players.push({ id: client.id, name: '' });
            client.join(payload.code);
            this.logger.log(`Client ${client.id} joined existing room ${payload.code}`);
            client.emit(GameRoomEvents.CodeValidation, { success: true, message: 'Joined the room' });
        }
        this.server.to(payload.code).emit(GameRoomEvents.AvatarUpdate, {
            selectedAvatars: Array.from(room.selectedAvatars),
            players: room.players
        });
    }



    @SubscribeMessage(GameRoomEvents.SelectAvatar)
    handleSelectAvatar(client: Socket, payload: { avatarId: string, roomCode: string, playerName: string }): void {
        console.log('Received selectAvatar event:', payload);
        const room = this.rooms.get(payload.roomCode);
        if (!room) {
            console.log('Room not found:', payload.roomCode);
            client.emit('selectAvatarResponse', { success: false, message: 'Invalid room code' });
            return;
        }
        console.log('Room found:', payload.roomCode);

        const isAvailable = this.checkAvatarAvailability(payload.avatarId, room);
        console.log('Avatar availability:', isAvailable);

        if (isAvailable) {
            room.selectedAvatars.add(payload.avatarId);
            const player = room.players.find(p => p.id === client.id);
            if (player) {
                player.name = payload.playerName;
                player.avatar = payload.avatarId;
                console.log('Player updated:', player);
                this.logger.log(room.players);
                client.emit('selectAvatarResponse', { success: true, message: 'Avatar selected successfully' });
                this.server.to(payload.roomCode).emit(GameRoomEvents.AvatarUpdate, {
                    avatarId: payload.avatarId,
                    available: false,
                    selectedAvatars: Array.from(room.selectedAvatars),
                    players: room.players
                });
            } else {
                console.log('Player not found in room');
                client.emit('selectAvatarResponse', { success: false, message: 'Player not found in room' });
            }
        } else {
            console.log('Avatar not available:', payload.avatarId);
            client.emit('selectAvatarResponse', { success: false, message: 'Avatar not available' });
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
        // @ts-ignore
        for (const [code, room] of this.rooms.entries()) {
            const index = room.players.findIndex(player => player.id === client.id);
            if (index !== -1) {
                const removedPlayer = room.players.splice(index, 1)[0];
                if (removedPlayer.avatar) {
                    room.selectedAvatars.delete(removedPlayer.avatar);
                }
                if (room.players.length === 0) {
                    this.rooms.delete(code);
                }
            }
        }
    }
}
