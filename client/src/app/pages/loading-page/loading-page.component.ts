import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';
import { Player } from '@common/interfaces';
import { SocketService } from '@app/services/socket.service';
import { ActivatedRoute } from '@angular/router';
import { AVATARS } from '@common/avatar';
import { PlayerService } from '@app/services/player.service';
const PLAYER_MIN = 2;
const PLAYER_MAX = 6;
const LOADING_DOTS_INTERVAL = 500;
const N_LOADING_DOTS = 3;

@Component({
    selector: 'app-loading-page',
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule, PlayerCardComponent],
    standalone: true,
})
export class LoadingPageComponent implements OnInit {
    accessCode: string;
    isLoading: boolean = true;
    loadingDots: string = '';
    players: Player[] = [];
    minPlayers: number = PLAYER_MIN;
    maxPlayers: number = PLAYER_MAX;

    protected readonly avatars = AVATARS;

    constructor(
        private socketService: SocketService,
        private playerService: PlayerService,
        private route: ActivatedRoute,
    ) {
        setInterval(() => {
            this.loadingDots = this.loadingDots.length < N_LOADING_DOTS ? this.loadingDots + '.' : '';
        }, LOADING_DOTS_INTERVAL);
    }

    ngOnInit() {
        this.route.paramMap.subscribe((params) => {
            this.accessCode = params.get('id') as string;
        });
        this.setupRoomUpdateListener();
    }

    checkLoadingState() {
        this.isLoading = this.players.length !== PLAYER_MAX;
    }

    addVirtualPlayer(): void {
        if (this.players.length < PLAYER_MAX) {
            this.players.push({ id: (this.players.length + 1).toString(), name: 'Player' + (this.players.length + 1).toString(), host: false });
            this.checkLoadingState();
        }
    }

    startGame(): void {
        alert(this.players);
    }

    onKick(player: Player): void {
        const playerToKickIndex = this.players.findIndex((p: Player) => p.id === player.id);
        alert(this.players[playerToKickIndex].name);
        if (playerToKickIndex !== -1 && this.players[playerToKickIndex].name) {
            this.playerService.kickPlayer(this.players[playerToKickIndex].name);
        }
    }
    private setupRoomUpdateListener() {
        this.socketService.on('roomUpdateResponse', (data: unknown) => {
            const updateData = data as { players: Player[] };
            if (updateData && Array.isArray(updateData.players)) {
                this.players = updateData.players;
                this.checkLoadingState();
            }
        });
    }
}
