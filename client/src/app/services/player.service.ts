import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket.service';
import { Stats } from '@app/components/character-stats/character-stats.component';
import { AVATARS } from '@common/avatar';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';

interface Player {
    name?: string;
    id?: string;
    avatar?: string;
    stats?: Stats;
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
    async toggleLock() {
        return await this.socketService.toggleLock(this.roomId);
    }
    private setupListeners() {
        this.socketService.isConnected().subscribe((isConnected) => {
            if (!isConnected) {
                this.reset();
                this.router.navigate(['/home']).then(() => alert('Vous avez perdu connection à la partie'));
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
            avatar: AVATARS[0].name,
            stats: undefined,
        };
    }
}
