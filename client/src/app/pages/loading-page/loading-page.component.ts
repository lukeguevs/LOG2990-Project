import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';
import { LockResponse, SocketResponse } from '@app/interfaces/socket-responses';
import { PlayerService } from '@app/services/player.service';
import { SocketService } from '@app/services/socket.service';
import { AVATARS } from '@common/avatar';
import { GameRoomEvents } from '@common/gateway-events';
import { Player, RoomData, VirtualPlayerTypes } from '@common/interfaces';
import { interval, Subscription } from 'rxjs';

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
export class LoadingPageComponent implements OnInit, OnDestroy {
    isLocked: boolean = false;
    isLoading: boolean = true;
    loadingDots: string = '';
    players: Player[] = [];
    minPlayers: number;
    maxPlayers: number;
    isVirtualPlayerTypeVisible: boolean;

    protected readonly avatars = AVATARS;
    private loadingDotsSubscription: Subscription;
    constructor(
        private socketService: SocketService,
        private playerService: PlayerService,
        private router: Router,
    ) {}

    get gridColumns(): string {
        if (this.maxPlayers !== MAX_PLAYERS || this.players.length <= MAX_N_COLUMNS) {
            return `repeat(${this.players.length}, 1fr)`;
        } else return `repeat(${MAX_N_COLUMNS}, 1fr)`;
    }

    ngOnInit() {
        if (this.playerService.roomId === '') {
            this.router.navigate(['/home']).then(() => this.socketService.disconnect());
        }
        this.playerService.updateRoom();
        this.setupRoomUpdateListener();
        this.loadingDotsSubscription = interval(LOADING_DOTS_INTERVAL).subscribe(() => {
            this.loadingDots = this.loadingDots.length < N_LOADING_DOTS ? this.loadingDots + '.' : '';
        });
    }
    ngOnDestroy() {
        this.socketService.off<SocketResponse>(GameRoomEvents.RoomUpdate);
        this.socketService.off<SocketResponse>(GameRoomEvents.ToggleLock);
        this.socketService.off(GameRoomEvents.StartGame);
        this.loadingDotsSubscription.unsubscribe();
    }

    checkLoadingState() {
        this.isLoading = this.players.length < this.maxPlayers && !this.isLocked;
        this.isVirtualPlayerTypeVisible = this.isLoading ? this.isVirtualPlayerTypeVisible : false;
    }

    addVirtualPlayer(): void {
        this.isVirtualPlayerTypeVisible = !this.isVirtualPlayerTypeVisible;
    }

    onChooseVirtualPlayerType(type: string): void {
        if (this.players.length < this.maxPlayers) {
            this.playerService.addVirtualPlayer(type as VirtualPlayerTypes);
            this.checkLoadingState();
        }
        this.isVirtualPlayerTypeVisible = false;
    }

    startGame(): void {
        this.playerService.startGame();
    }

    leaveGame(): void {
        this.playerService.quitGame();
    }

    onKick(player: Player): void {
        const playerToKickIndex = this.players.findIndex((p: Player) => p.id === player.id);
        if (playerToKickIndex !== -1) {
            this.playerService.kickPlayer(this.players[playerToKickIndex].id);
        }
    }

    isHost() {
        return this.playerService.player.isHost;
    }

    getRoomId() {
        return this.playerService.roomId;
    }

    onLock() {
        this.playerService.toggleLock();
    }

    private setupRoomUpdateListener() {
        this.socketService.on<RoomData>(GameRoomEvents.RoomUpdate, (data) => {
            if (data && Array.isArray(data.players)) {
                this.players = data.players;
                this.maxPlayers = data.playerMax;
                this.minPlayers = data.playerMin;
                this.isLocked = data.isLocked;
                this.checkLoadingState();
            }
        });
        this.socketService.on<LockResponse>(GameRoomEvents.ToggleLock, (data) => {
            if (data) {
                this.isLocked = data.isLocked;
                this.checkLoadingState();
            }
        });
        this.socketService.on<GameRoomEvents.StartGame>(GameRoomEvents.StartGame, () => {
            this.router.navigate(['/game']).then();
        });
    }
}
