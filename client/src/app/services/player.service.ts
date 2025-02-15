import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket.service';
import { AVATARS } from '@common/avatar';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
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
    selectedAvatarsSubject: Subject<string[]>;

    constructor(
        private socketService: SocketService,
        private router: Router,
    ) {
        this.setupListeners();
    }
    selectAvatar(): void {
        this.socketService
            .selectAvatar({
                player: this.player,
                roomCode: this.roomId,
            })
            .then((response) => {
                // @ts-ignore
                this.player.id = response.id;
                // @ts-ignore
                this.player.name = response.name;
                this.router.navigate([`/loading/${this.roomId}`]);
            })
            .catch((error) => {
                alert(error.message);
            });
    }
    async updateAvatars() {
        try {
            const response = await this.socketService.requestAvatarUpdate(this.roomId);
            // @ts-ignore
            this.selectedAvatars = response.selectedAvatars;
        } catch (error) {
            alert('erreur lors de la mise a jour des avatars');
        }
    }
    kickPlayer(player: string) {
        this.socketService.kickPlayer(player, this.roomId);
    }
    createGame(gameId: string): void {
        this.socketService.createGame(gameId).then((response) => {
            // @ts-ignore
            if (response.roomId) {
                // @ts-ignore
                this.roomId = response.roomId;
                this.player.host = true;
                this.router.navigate(['/stats', this.roomId]);
            } else {
                alert('Erreur de création de la partie');
            }
        });
    }
    joinGame(roomCode: string) {
        this.socketService.sendMessage('joinGame', { code: roomCode }).catch((error) => {
            alert(error.message);
        });
    }
    quitGame() {
        this.socketService.disconnect();
    }
    addVirtualPlayer(type: VirtualPlayerTypes) {
        this.socketService.addVirtualPlayer(this.roomId, type);
    }
    async toggleLock() {
        return await this.socketService.toggleLock(this.roomId);
    }
    private setupListeners() {
        this.socketService.isConnected().subscribe((isConnected) => {
            if (!isConnected) {
                this.reset();
                this.router.navigate(['/home']).then(() => alert('Vous avez quitté la partie'));
            }
        });
        // @ts-ignore
        this.socketService.on('kickedFromRoom', (data: { message: string }) => {
            this.reset();
            this.router.navigate(['/home']).then(() => alert(data.message));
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
