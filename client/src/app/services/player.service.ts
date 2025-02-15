import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket.service';
import { AVATARS } from '@common/avatar';
import { Router } from '@angular/router';
import { Player, VirtualPlayerTypes } from '@common/interfaces';

@Injectable({
    providedIn: 'root',
})
export class PlayerService {
    player: Player = {
        name: '',
        id: '',
        avatar: AVATARS[0].name,
        stats: undefined,
        host: false,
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
            .sendMessageAndWait('selectAvatar', {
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
        this.socketService.sendMessage('avatarUpdate', this.roomId).catch((error) => {
            alert(error);
        });
    }
    kickPlayer(player: string) {
        this.socketService.sendMessage('kickPlayer', { player, roomId: this.roomId }).then();
    }
    createGame(gameId: string): void {
        this.socketService
            .sendMessageAndWait('createGame', { gameId })
            .then((response) => {
                // @ts-ignore
                if (response.roomId) {
                    // @ts-ignore
                    this.roomId = response.roomId;
                    this.player.host = true;
                    this.router.navigate(['/stats/', this.roomId]).then();
                }
            })
            .catch((error) => {
                alert(error.message);
            });
    }
    joinGame(roomId: string) {
        this.socketService.sendMessage('joinGame', { roomId }).catch((error) => {
            alert(error.message);
        });
    }
    quitGame() {
        this.socketService.disconnect();
    }
    addVirtualPlayer(type: VirtualPlayerTypes) {
        this.socketService.sendMessage('addVirtualPlayer', { roomId: this.roomId, type }).then();
    }
    toggleLock() {
        this.socketService.sendMessage('toggleLock', { roomId: this.roomId }).then();
    }
    private setupListeners() {
        this.socketService.isConnected().subscribe((isConnected) => {
            if (!isConnected) {
                this.reset();
                this.router.navigate(['/home']).then(() => alert('Vous avez quitté la partie'));
            }
        });
        this.socketService.on('kickedFromRoom', (data) => {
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
            host: false,
            avatar: AVATARS[0].name,
            stats: undefined,
        };
    }
}
