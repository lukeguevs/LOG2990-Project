import { Injectable, Logger } from '@nestjs/common';
import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { BoardService } from '@app/services/game/game.service';
import { BASE_STAT, MAX_PLAYER, MAX_STAT, MIN_PLAYER } from '@common/constants';
import { Player, RoomData, Stats, VirtualPlayerTypes } from '@common/interfaces';
import { AVATARS } from '@common/avatar';

enum GameRoomEvents {
    JoinGame = 'joinGame',
    CreateGame = 'createGame',
    CodeValidation = 'codeValidation',
    SelectAvatar = 'selectAvatar',
    AvatarUpdate = 'avatarUpdate',
    RoomUpdate = 'roomUpdateResponse',
    KickPlayer = 'kickPlayer',
    ToggleLock = 'toggleLock',
    AddVirtualPlayer = 'addVirtualPlayer',
}

const ROOM_MIN = 1000;
const ROOM_MULTIPLIER = 9000;

@WebSocketGateway({ cors: true })
@Injectable()
export class GameRoomGateway implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit {
    @WebSocketServer()
    private server: Server;
    private rooms: Map<string, RoomData> = new Map();
    private virtualPlayerNames = ['Nicolas', 'Maxime', 'Victor', 'Lucas', 'Olivier', 'Simon', 'Pedro'];

    constructor(
        private readonly logger: Logger,
        private gameService: BoardService,
    ) {}

    @SubscribeMessage(GameRoomEvents.CreateGame)
    async handleCreateGame(client: Socket, payload: { gameId: string }) {
        try {
            this.logger.log(payload.gameId);
            const size = (await this.gameService.getGameById(payload.gameId)).gridSize;

            const roomId = this.generateUniqueRoomId();
            this.rooms.set(roomId, {
                players: [{ id: client.id, host: true }],
                selectedAvatars: [],
                mapId: payload.gameId,
                playerMax: MAX_PLAYER.get(size),
                playerMin: MIN_PLAYER,
                isLocked: false,
            });
            client.join(roomId);
            this.logger.log(`New room created: ${roomId} for game ${payload.gameId} by client ${client.id}`);
            const response = { success: true, message: 'Room created successfully', roomId };
            this.broadcastRoomUpdate(roomId);
            client.emit(GameRoomEvents.CreateGame, response);
        } catch (error) {
            const errorResponse = { success: false, message: 'Failed to create room' };
            client.emit(GameRoomEvents.CreateGame, errorResponse);
        }
    }

    @SubscribeMessage(GameRoomEvents.JoinGame)
    handleJoinGame(client: Socket, payload: { roomId: string }): void {
        if (!this.rooms.has(payload.roomId)) {
            client.emit(GameRoomEvents.CodeValidation, { success: false, message: "La partie n'existe pas" });
            return;
        }

        const room = this.rooms.get(payload.roomId);

        const existingPlayer = room.players.find((player) => player.id === client.id);
        if (existingPlayer) {
            this.logger.log(`Client ${client.id} rejoined room ${payload.roomId}`);
            client.join(payload.roomId);
            this.broadcastRoomUpdate(payload.roomId);
            client.emit(GameRoomEvents.CodeValidation, { success: true, message: 'rejoint la partie' });
        } else if (room.players.length >= room['playerMax']) {
            client.emit(GameRoomEvents.CodeValidation, { success: false, message: 'la partie est pleine' });
        } else if (room.isLocked) {
            client.emit(GameRoomEvents.CodeValidation, { success: false, message: 'la partie est verrouillée' });
        } else {
            room.players.push({ id: client.id, host: false });
            client.join(payload.roomId);
            if (room.players.length === room['playerMax']) {
                room.isLocked = true;
            }
            this.logger.log(`Client ${client.id} joined existing room ${payload.roomId}`);
            this.broadcastRoomUpdate(payload.roomId);
            client.emit(GameRoomEvents.CodeValidation, { success: true, message: 'joint la partie' });
        }
        this.server.to(payload.roomId).emit(GameRoomEvents.AvatarUpdate, {
            selectedAvatars: Array.from(room.selectedAvatars),
        });
    }

    @SubscribeMessage(GameRoomEvents.SelectAvatar)
    handleSelectAvatar(client: Socket, payload: { roomId: string; player: Player }): void {
        const room = this.rooms.get(payload.roomId);
        if (!room) {
            client.emit(GameRoomEvents.SelectAvatar, { success: false, message: 'Le code est invalide!' });
            return;
        }
        const isAvailable = this.checkAvatarAvailability(payload.player.avatar, room);

        if (isAvailable) {
            room.selectedAvatars.push(payload.player.avatar);
            const player = room.players.find((playerToFind) => playerToFind.id === client.id);
            if (player) {
                player.name = this.generateUniqueName(payload.player.name, room);
                player.avatar = payload.player.avatar;
                player.stats = payload.player.stats;
                this.logger.log('Current Players: ', room.players);
                client.emit(GameRoomEvents.SelectAvatar, { success: true, id: player.id, name: player.name });
                this.broadcastRoomUpdate(payload.roomId);
                this.broadcastAvatarUpdate(payload.roomId);
            } else {
                client.emit(GameRoomEvents.SelectAvatar, { success: false, message: "Vous n'êtes pas dans cette partie" });
            }
        } else {
            client.emit(GameRoomEvents.SelectAvatar, { success: false, message: "L'avatar est déjà pris!" });
        }
    }
    @SubscribeMessage(GameRoomEvents.AvatarUpdate)
    handleAvatarUpdate(client: Socket, payload: { roomId: string }) {
        const room = this.rooms.get(payload.roomId);
        if (room) {
            const selectedAvatars = room.selectedAvatars;
            this.server.to(payload.roomId).emit(GameRoomEvents.AvatarUpdate, { selectedAvatars });
        }
    }
    @SubscribeMessage(GameRoomEvents.KickPlayer)
    handleKickPlayer(client: Socket, payload: { player: string; roomId: string }) {
        const room = this.rooms.get(payload.roomId);
        if (room) {
            this.logger.log(room);
            const playerIndex = room.players.findIndex((p) => p.id === payload.player);
            if (playerIndex !== -1) {
                const kickedPlayer = room.players[playerIndex];
                room.players.splice(playerIndex, 1);

                if (kickedPlayer.avatar) {
                    const avatarIndex = room.selectedAvatars.indexOf(kickedPlayer.avatar);
                    if (avatarIndex !== -1) {
                        room.selectedAvatars.splice(avatarIndex, 1);
                    }
                }

                const playerSocket = this.server.sockets.sockets.get(kickedPlayer.id);
                if (playerSocket) {
                    playerSocket.leave(payload.roomId);
                    playerSocket.emit('kickedFromRoom', { message: 'Vous avez été retiré de la partie' });
                }
                room.isLocked = false;
                this.broadcastRoomUpdate(payload.roomId);
                this.broadcastAvatarUpdate(payload.roomId);

                this.logger.log(`Player ${kickedPlayer.id} kicked from room ${payload.roomId}`);
            }
        }
    }
    @SubscribeMessage(GameRoomEvents.ToggleLock)
    handleToggleLock(client: Socket, payload: { roomId: string }) {
        const room = this.rooms.get(payload.roomId);
        if (room) {
            room.isLocked = !room.isLocked;
            client.emit(GameRoomEvents.ToggleLock, { isLocked: room.isLocked });
        }
    }
    @SubscribeMessage(GameRoomEvents.AddVirtualPlayer)
    handleAddVirtualPlayer(client: Socket, payload: { roomId: string; type: VirtualPlayerTypes }) {
        const room = this.rooms.get(payload.roomId);
        const virtualPlayerName = this.generateUniqueVirtualPlayerName(room);
        const virtualPlayer: Player = {
            id: `virtual-${Date.now()}`,
            host: false,
            name: virtualPlayerName,
            avatar: this.getRandomAvailableAvatar(room),
            type: payload.type,
            stats: this.generateRandomStats(),
        };
        room.players.push(virtualPlayer);
        if (virtualPlayer.avatar) {
            room.selectedAvatars.push(virtualPlayer.avatar);
        }
        if (room.players.length === room['playerMax']) {
            room.isLocked = true;
        }
        this.broadcastRoomUpdate(payload.roomId);
        this.broadcastAvatarUpdate(payload.roomId);

        this.logger.log(`Virtual player ${virtualPlayer.name} added to room ${payload.roomId}`);
        this.logger.log('Current Players: ', room.players);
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
    private generateUniqueVirtualPlayerName(room: RoomData): string {
        const randomIndex = Math.floor(Math.random() * this.virtualPlayerNames.length);
        const randomName = this.virtualPlayerNames[randomIndex];
        return this.generateUniqueName(randomName, room);
    }

    private getRandomAvailableAvatar(room: RoomData): string | undefined {
        const allAvatars = AVATARS.map((avatar) => avatar.name);
        const availableAvatars = allAvatars.filter((avatar) => !room.selectedAvatars.includes(avatar));

        if (availableAvatars.length === 0) return undefined;

        const randomIndex = Math.floor(Math.random() * availableAvatars.length);
        return availableAvatars[randomIndex];
    }

    private generateRandomStats(): Stats {
        const halfPercentage = 0.5;
        const isLifeFour = Math.random() < halfPercentage;
        const isAttackFour = Math.random() < halfPercentage;
        return {
            life: isLifeFour ? BASE_STAT : MAX_STAT,
            speed: isLifeFour ? MAX_STAT : BASE_STAT,
            attack: isAttackFour ? BASE_STAT : MAX_STAT,
            defense: isAttackFour ? MAX_STAT : BASE_STAT,
        };
    }

    private checkAvatarAvailability(avatarId: string, room: RoomData): boolean {
        return !room.selectedAvatars.includes(avatarId);
    }
    private removeClientFromRooms(client: Socket) {
        // @ts-ignore
        for (const [code, room] of this.rooms.entries()) {
            const index = room.players.findIndex((player) => player.id === client.id);
            if (index !== -1) {
                const removedPlayer = room.players.splice(index, 1)[0];
                if (removedPlayer.avatar) {
                    const avatarIndex = room.selectedAvatars.indexOf(removedPlayer.avatar);
                    if (avatarIndex !== -1) {
                        room.selectedAvatars.splice(avatarIndex, 1);
                    }
                }
                this.logger.log('Removed player, updated list: ', room.players);
                if (room.players.length === 0 || removedPlayer.host) {
                    this.server.to(code).emit('kickedFromRoom', { message: "L'hôte a quitté la partie" });
                    this.rooms.delete(code);
                } else {
                    this.broadcastRoomUpdate(code);
                    this.broadcastAvatarUpdate(code);
                }
            }
        }
    }
    private generateUniqueName(name: string, room: RoomData): string {
        let uniqueName = name;
        let suffix = 1;

        while (room.players.some((player) => player.name === uniqueName)) {
            suffix++;
            uniqueName = `${name}-${suffix}`;
        }

        return uniqueName;
    }
    private generateUniqueRoomId(): string {
        let roomId: string;
        do {
            roomId = Math.floor(ROOM_MIN + Math.random() * ROOM_MULTIPLIER).toString();
        } while (this.rooms.has(roomId));
        return roomId;
    }
    private broadcastRoomUpdate(roomId: string) {
        const room = this.rooms.get(roomId);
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
        const room = this.rooms.get(roomId);
        if (room) {
            this.server.to(roomId).emit(GameRoomEvents.AvatarUpdate, {
                selectedAvatars: Array.from(room.selectedAvatars),
            });
        }
    }
}
