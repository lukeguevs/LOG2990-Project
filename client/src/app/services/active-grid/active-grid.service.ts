import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents } from '@common/gateway-events';
import { Grid, Player, PlayerPath } from '@common/interfaces';
import { Position } from '@common/types';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PlayerService } from '../player/player.service';

@Injectable({
    providedIn: 'root',
})
export class ActiveGridService {
    _gridSubject = new BehaviorSubject<Grid | undefined>(undefined);
    grid$ = this._gridSubject.asObservable();
    selectedPlayerPosition: Position | undefined;
    selectedPlayer: Player | undefined;
    private readonly apiUrl = environment.serverUrl + '/game/start';

    constructor(
        private http: HttpClient,
        private socketService: SocketService,
        private playerMovementService: PlayerMovementService,
        private router: Router,
        private alertService: AlertService,
        private playerService: PlayerService
    ) {}

    reset() {
        this.selectedPlayer = undefined;
        this.selectedPlayerPosition = undefined;
        this._gridSubject.next(undefined);
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation) {
            const targetUrl = currentNavigation.finalUrl?.toString();
            // Check if navigating to a loading route
            if (targetUrl && targetUrl.includes('/loading/')) {
                this.socketService.disconnect();
            }
        }
    }
    loadGrid(roomId: string): void {
        this.http.post<Grid>(this.apiUrl, { roomId }).subscribe({
            next: (mapData) => {
                this._gridSubject.next(mapData);
                this.playerMovementService.setGrid(mapData);

                this.socketService.on<PlayerPath>(ActiveGameEvents.PlayerPath, (data) => {
                    this.playerMovementService.movePlayer(data.player, data.path);
                });
            },
            error: () => {
                this.reset();
                this.router.navigate(['/home']).then(() => this.alertService.alert('Vous avez quitter la partie'));
            },
        });
    }

    selectPlayer(position: Position): void {
        const grid = this._gridSubject.value;
        if (!grid) return;

        const cell = grid.board[position.x][position.y];
        if (cell.player && !this.selectedPlayerPosition) {
            this.selectedPlayer = cell.player;
            this.selectedPlayerPosition = position;
            this.playerMovementService.getReachableTiles(this.selectedPlayer);
        }
    }

    moveSelectedPlayer(position: Position): void {
        if (!this.selectedPlayer || !this.selectedPlayerPosition) return;

        const grid = this._gridSubject.value;
        if (!grid) return;

        this.playerMovementService.reachableTiles = [];
        this.selectedPlayerPosition = undefined;

        this.socketService.sendMessage(ActiveGameEvents.MovePlayer, {
            grid,
            player: this.selectedPlayer,
            position,
            roomId: this.playerService.roomId
        });

        this.selectedPlayer = undefined;
    }

    getReachableTile(position: Position) {
        return this.playerMovementService.reachableTiles.find((t) => t.x === position.x && t.y === position.y);
    }

    getHighlightedTile(position: Position) {
        return this.playerMovementService.highlightedPath.positions.find((t) => t.x === position.x && t.y === position.y);
    }
}
