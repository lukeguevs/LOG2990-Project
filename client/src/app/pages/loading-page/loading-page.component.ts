import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';
import { PlayerService } from '@app/services/player.service';
import { SocketService } from '@app/services/socket.service';
import { AVATARS } from '@common/avatar';
import { Player } from '@common/interfaces';
import { RoomData } from '@common/interfaces';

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
    roomData: RoomData 
    accessCode: string;
    isLocked: boolean = false;
    isLoading: boolean = true;
    isPlayerHost: boolean;
    socketId: string | undefined = this.socketService.getSocketId();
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
    get gridColumns(): string {
        return `repeat(${Math.max(this.minPlayers, Math.ceil(this.maxPlayers / 2))}, 1fr)`;
    }
    ngOnInit() {
        this.route.paramMap.subscribe((params) => {
            this.accessCode = params.get('id') as string;
        });
        this.socketService.on('roomUpdateResponse', (data: unknown) => {
            const roomData = data as RoomData;
            this.roomData = roomData;
            this.players = this.roomData.players;
            const currentPlayer = this.players.find(player => player.id === this.socketId);
            this.isPlayerHost = currentPlayer ? currentPlayer.host : false;
        });
        this.setupRoomUpdateListener();
    }
    checkLoadingState() {
        if (this.players.length === PLAYER_MAX) {
            this.isLoading = false;
            this.isLocked = true;
        } else this.isLoading = true;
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
        if (playerToKickIndex !== -1 && this.players[playerToKickIndex].name) {
            this.playerService.kickPlayer(this.players[playerToKickIndex].name);
        }
    }
    async onLock() {
        if (this.players.length < this.maxPlayers) {
            this.isLocked = !this.isLocked;
            this.isLocked = await this.playerService.toggleLock();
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
