import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents } from '@common/gateway-events';
import { GlobalStats, Player, PlayerStats } from '@common/interfaces';
import { MS_IN_SECOND, SECONDS_IN_MINUTE, PADDED_SECONDS } from '@common/constants';

@Component({
    selector: 'app-end-page',
    templateUrl: './end-page.component.html',
    styleUrls: ['./end-page.component.scss'],
    imports: [CommonModule, GameChatComponent],
    standalone: true,
})
export class EndPageComponent implements OnInit, OnDestroy {
    players: Player[] = [];
    globalStats: GlobalStats;
    formattedDuration = '';
    private ascending: boolean = true;

    constructor(private socketService: SocketService) {}

    ngOnInit() {
        this.setupEventListener();
    }

    ngOnDestroy(): void {
        this.socketService.disconnect();
        this.turnOffListeners();
    }

    sortTable(column: keyof PlayerStats | 'name') {
        if (this.players.length === 0) return;

        this.ascending = !this.ascending;

        this.players.sort((a, b) => {
            if (column === 'name') {
                const nameA = a.name?.toLowerCase() || '';
                const nameB = b.name?.toLowerCase() || '';
                return this.ascending ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
            }

            const valueA = Number(a.playerStats?.[column]) || 0;
            const valueB = Number(b.playerStats?.[column]) || 0;
            return this.ascending ? valueA - valueB : valueB - valueA;
        });
    }

    private formatTime(durationInMs: number): string {
        const totalSeconds = Math.floor(durationInMs / MS_IN_SECOND);
        const minutes = Math.floor(totalSeconds / SECONDS_IN_MINUTE);
        const seconds = totalSeconds % SECONDS_IN_MINUTE;
        const paddedSeconds = seconds < PADDED_SECONDS ? `0${seconds}` : seconds;
        return `${minutes}m ${paddedSeconds}s`;
    }

    private setupEventListener() {
        this.socketService.on<{ players: Player[]; globalStats: GlobalStats }>(ActiveGameEvents.GameEnded, (result) => {
            this.players = result.players ?? [];
            this.globalStats = result.globalStats ?? {
                duration: 0,
                totalTurns: 0,
                doorsUsed: [],
                doorsUsedPercent: 0,
                tilesVisited: [],
                tilesVisitedPercentage: 0,
                flagHolders: [],
            };
            this.formattedDuration = this.formatTime(this.globalStats.duration) ?? '';
        });
    }

    private turnOffListeners() {
        this.socketService.off(ActiveGameEvents.GameEnded);
    }
}
