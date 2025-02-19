import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket.service';
import { AVATARS } from '@common/avatar';
import { Router } from '@angular/router';
import { Player, VirtualPlayerTypes } from '@common/interfaces';
import { GameRoomEvents } from '@common/gateway-events';
import { SocketResponse } from '@app/interfaces/socket-responses';
import { AlertService } from '@app/services/alert.service';

interface SelectAvatarResponse {
    success: boolean;
    message?: string;
    id?: string;
    name?: string;
}
interface CreateGameResponse {
    success: boolean;
    message?: string;
    roomId?: string;
}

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
        private alertService: AlertService,
    ) {
        this.setupListeners();
    }
    selectAvatar(): void {
        this.socketService
            .sendMessageAndWait<SelectAvatarResponse>(GameRoomEvents.SelectAvatar, {
                player: this.player,
                roomId: this.roomId,
            })
            .then((response) => {
                if (response.success && response.id && response.name) {
                    this.player.id = response.id;
                    this.player.name = response.name;
                    this.router.navigate(['/loading/', this.roomId]).then();
                }
            })
            .catch((error) => {
                this.alertService.alert(error.message);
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
            .sendMessageAndWait<CreateGameResponse>(GameRoomEvents.CreateGame, { gameId })
            .then((response) => {
                if (response.roomId && response.success) {
                    this.roomId = response.roomId;
                    this.player.isHost = true;
                    this.router.navigate(['/stats/', this.roomId]).then();
                }
            })
            .catch((error) => {
                this.alertService.alert(error.message);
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
                if (this.roomId !== '') {
                    this.reset();
                    this.router.navigate(['/home']).then(() => this.alertService.alert('Vous avez quitté la partie'));
                }
            }
        });
        this.socketService.on<SocketResponse>(GameRoomEvents.KickUpdate, (data) => {
            this.reset();
            if (data.message) this.router.navigate(['/home']).then(() => this.alertService.alert(data.message as string));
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
