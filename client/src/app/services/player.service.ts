import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket.service';
import { AVATARS } from '@common/avatar';
import { Router } from '@angular/router';
import { Player, VirtualPlayerTypes } from '@common/interfaces';
import { GameRoomEvents } from '@common/gateway-events';

@Injectable({
    providedIn: 'root',
})
export class PlayerService {
    player: Player = {
        name: '',
        id: '',
        avatar: AVATARS[0].name,
        stats: undefined,
        isHost: false,
    };
    roomId: string;
    selectedAvatars: string[] = [];

    constructor(
        private socketService: SocketService,
        private router: Router,
    ) {
        this.setupListeners();
    }
    selectAvatar(): void {
        this.socketService
            .sendMessageAndWait(GameRoomEvents.SelectAvatar, {
                player: this.player,
                roomId: this.roomId,
            })
            .then((response) => {
                // @ts-ignore
                this.player.id = response.id;
                // @ts-ignore
                this.player.name = response.name;
                this.router.navigate(['/loading/', this.roomId]).then();
            })
            .catch((error) => {
                alert(error.message);
            });
    }
    updateAvatars() {
        this.socketService.sendMessage(GameRoomEvents.AvatarUpdate, this.roomId);
    }
    kickPlayer(player: string) {
        this.socketService.sendMessage(GameRoomEvents.KickPlayer, { player, roomId: this.roomId });
    }
    createGame(gameId: string): void {
        this.socketService
            .sendMessageAndWait(GameRoomEvents.CreateGame, { gameId })
            .then((response) => {
                // @ts-ignore
                if (response.roomId) {
                    // @ts-ignore
                    this.roomId = response.roomId;
                    this.player.isHost = true;
                    this.router.navigate(['/stats/', this.roomId]).then();
                }
            })
            .catch((error) => {
                alert(error.message);
            });
    }
    joinGame(roomId: string) {
        this.socketService.sendMessage(GameRoomEvents.JoinGame, { roomId });
    }
    quitGame() {
        this.socketService.disconnect();
    }
    addVirtualPlayer(type: VirtualPlayerTypes) {
        this.socketService.sendMessage(GameRoomEvents.AddVirtualPlayer, { roomId: this.roomId, type });
    }
    toggleLock() {
        this.socketService.sendMessage(GameRoomEvents.ToggleLock, { roomId: this.roomId });
    }
    private setupListeners() {
        this.socketService.isConnected().subscribe((isConnected) => {
            if (!isConnected) {
                this.reset();
                this.router.navigate(['/home']).then(() => alert('Vous avez quitté la partie'));
            }
        });
        this.socketService.on(GameRoomEvents.KickUpdate, (data) => {
            this.reset();
            const updatedData = data as { message: string };
            if (updatedData && updatedData.message) this.router.navigate(['/home']).then(() => alert(updatedData.message));
        });
    }
    private reset() {
        this.roomId = '';
        this.player = {
            name: '',
            id: '',
            isHost: false,
            avatar: AVATARS[0].name,
            stats: undefined,
        };
    }
}
