import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket.service';
import { Stats } from '@app/components/character-stats/character-stats.component';
import { AVATARS } from '@common/avatar';
import { Router } from '@angular/router';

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

    constructor(
        private socketService: SocketService,
        private router: Router,
    ) {
        this.player.name = '';
        this.player.id = '';
        this.player.avatar = AVATARS[0].name;
    }

    selectAvatar(roomId: string): void {
        this.socketService
            .selectAvatar({
                player: this.player,
                roomCode: roomId,
            })
            .then(() => {
                this.router.navigate([`/loading/${roomId}`]);
            })
            .catch((error) => {
                alert(error.message);
            });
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
    joinGame(roomCode: string)  {
        this.socketService.sendMessage('joinGame', { code: roomCode }).catch((error) => {
                alert(error.message);
            });
    }
}
