import { Injectable, Logger } from '@nestjs/common';
import { Player, RoomData, Stats, VirtualPlayerTypes } from '@common/interfaces';
import { AVATARS } from '@common/avatar';
import { BASE_STAT, MAX_STAT, MIN_PLAYER, MAX_PLAYER } from '@common/constants';
import { BoardService } from '@app/services/game/game.service';
import { Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';

const DIGIT_MULTIPLIER = 10;
const ID_LENGTH = 4;

@Injectable()
export class GameRoomService {
    private _rooms: Map<string, RoomData> = new Map();
    private virtualPlayerNames = ['Nicolas', 'Maxime', 'Victor', 'Lucas', 'Olivier', 'Simon', 'Pedro'];

    constructor(
        private gameService: BoardService,
        private readonly logger: Logger,
    ) {}
    get rooms() {
        return this._rooms;
    }
    async createGameRoom(gameId: string, clientId: string): Promise<string> {
        this.logger.log(clientId);
        const size = (await this.gameService.getGameById(gameId)).gridSize;
        const roomId = this.generateUniqueRoomId();
        this._rooms.set(roomId, {
            players: [],
            selectedAvatars: [],
            mapId: gameId,
            playerMax: MAX_PLAYER.get(size),
            playerMin: MIN_PLAYER,
            isLocked: false,
            joiningList: [{ id: clientId, isHost: true }],
        });
        return roomId;
    }
    joinGameRoom(roomId: string, clientId: string): boolean {
        const room = this._rooms.get(roomId);
        if (!room || room.isLocked) return false;

        room.joiningList.push({ id: clientId, isHost: false });
        return true;
    }
    selectAvatar(roomId: string, clientId: string, player: Player) {
        const room = this._rooms.get(roomId);
        if (room.selectedAvatars.includes(player.avatar)) return false;
        if (!player) return false;

        player.name = this.generateUniqueName(player.name, room);
        player.id = clientId;
        room.selectedAvatars.push(player.avatar);
        room.players.push(player);

        if (room.players.length >= room.playerMax) {
            room.isLocked = true;
        }
        const playerSelectingIndex = room.joiningList.findIndex((playerToFind) => playerToFind.id === clientId);
        if (playerSelectingIndex !== -1) {
            room.joiningList.splice(playerSelectingIndex, 1);
        }

        return player;
    }
    kickPlayer(roomId: string, playerId: string): boolean {
        const room = this._rooms.get(roomId);
        const playerIndex = room.players.findIndex((playerToKick) => playerToKick.id === playerId);
        if (playerIndex === -1) return false;
        const avatarIndex = room.selectedAvatars.findIndex((avatar) => avatar === room.players[playerIndex].avatar);
        if (avatarIndex === -1) return false;
        room.players.splice(playerIndex, 1);
        room.selectedAvatars.splice(avatarIndex, 1);
        room.isLocked = false;
        return true;
    }
    addVirtualPlayer(roomId: string, type: VirtualPlayerTypes): Player {
        const room = this._rooms.get(roomId);
        const virtualPlayerName = this.generateUniqueVirtualPlayerName(room);
        const virtualPlayer: Player = {
            id: `virtual-${uuidv4()}`,
            isHost: false,
            name: virtualPlayerName,
            avatar: this.getRandomAvailableAvatar(room),
            type,
            stats: this.generateRandomStats(),
        };
        room.players.push(virtualPlayer);
        room.selectedAvatars.push(virtualPlayer.avatar);

        if (room.players.length === room.playerMax) {
            room.isLocked = true;
        }

        return virtualPlayer;
    }
    getSelectedAvatars(roomId: string) {
        return this._rooms.get(roomId).selectedAvatars;
    }
    isLocked(roomId: string) {
        return this._rooms.get(roomId).isLocked;
    }
    toggleLock(roomId: string) {
        this._rooms.get(roomId).isLocked = !this._rooms.get(roomId).isLocked;
        return this._rooms.get(roomId).isLocked;
    }
    hasRoom(roomId: string) {
        return this._rooms.has(roomId);
    }
    removeClientFromRooms(client: Socket) {
        for (const [roomId, room] of this._rooms.entries()) {
            const index = room.players.findIndex((player) => player.id === client.id);
            if (index !== -1) {
                const removedPlayer = room.players.splice(index, 1)[0];
                if (removedPlayer.avatar) {
                    const avatarIndex = room.selectedAvatars.indexOf(removedPlayer.avatar);
                    if (avatarIndex !== -1) {
                        room.selectedAvatars.splice(avatarIndex, 1);
                    }
                }
                if (removedPlayer) {
                    const avatarIndex = room.joiningList.indexOf(removedPlayer);
                    if (avatarIndex !== -1) {
                        room.selectedAvatars.splice(avatarIndex, 1);
                    }
                }
                if (room.players.length === 0 || removedPlayer.isHost) {
                    this._rooms.delete(roomId);
                    return { isHost: true, roomId };
                } else {
                    return { isHost: false, roomId };
                }
            }
        }
        return { isHost: undefined, roomId: undefined };
    }
    private generateUniqueRoomId(): string {
        let roomId: string;
        do {
            roomId = Array.from({ length: ID_LENGTH }, () => Math.floor(Math.random() * DIGIT_MULTIPLIER)).join('');
        } while (this._rooms.has(roomId));
        return roomId;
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
}
