import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';
import { PlayerService } from '@app/services/player.service';
import { SocketService } from '@app/services/socket.service';
import { AVATARS } from '@common/avatar';
import { Player, RoomData } from '@common/interfaces';

const MAX_PLAYERS = 6;
const MAX_N_COLUMNS = 3;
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
    isLocked: boolean = false;
    isLoading: boolean = true;
    loadingDots: string = '';
    players: Player[] = [];
    minPlayers: number;
    maxPlayers: number;
    isVirtualPlayerTypeVisible: boolean;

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
        if (this.maxPlayers !== MAX_PLAYERS || this.players.length <= MAX_N_COLUMNS) {
            return `repeat(${this.players.length}, 1fr)`;
        } else return 'repeat(MAX_N_COLUMNS, 1fr)';
    }
    ngOnInit() {
        this.route.paramMap.subscribe((params) => {
            this.accessCode = params.get('id') as string;
        });
        this.setupRoomUpdateListener();
    }
    checkLoadingState() {
        if (this.players.length >= this.maxPlayers) {
            this.isLoading = false;
            this.isLocked = true;
        } else this.isLoading = true;
    }
    addVirtualPlayer(): void {
        this.isVirtualPlayerTypeVisible = !this.isVirtualPlayerTypeVisible;
    }
    onChooseVirtualPlayerType(type: string): void {
        if (this.players.length < this.maxPlayers) {
            this.players.push({ id: (this.players.length + 1).toString(), name: 'Player' + (this.players.length + 1).toString(), host: false });
            console.log(`added VP of type ${type}`);
            this.checkLoadingState();
        }
        this.isVirtualPlayerTypeVisible = false;
    }
    startGame(): void {
        alert(this.players);
    }
    leaveGame(): void {
        alert('leaving game');
    }
    onKick(player: Player): void {
        const playerToKickIndex = this.players.findIndex((p: Player) => p.id === player.id);
        if (playerToKickIndex !== -1) {
            this.playerService.kickPlayer(this.players[playerToKickIndex].id);
        }
    }
    isHost() {
        return this.playerService.player.host;
    }
    async onLock() {
        this.isLocked = await this.playerService.toggleLock();
    }
    private setupRoomUpdateListener() {
        this.socketService.on('roomUpdateResponse', (data: unknown) => {
            const updateData = data as RoomData;
            if (updateData && Array.isArray(updateData.players)) {
                this.players = updateData.players;
                this.maxPlayers = updateData.playerMax;
                this.minPlayers = updateData.playerMin;
                this.isLocked = updateData.isLocked;
                this.isLoading = updateData.players.length < this.maxPlayers;
                this.checkLoadingState();
            }
        });
    }
}
