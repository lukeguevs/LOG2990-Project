import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Grid, Player, Path } from '@common/interfaces';
import { SocketService } from '@app/services/socket.service';
import { ActiveGameEvents } from '@common/gateway-events';
import { PlayerMovementService } from '@app/services/player-movement.service';
import { AlertService } from '@app/services/alert.service';
import { Position } from '@common/types';

@Injectable({
    providedIn: 'root',
})
export class ActiveGridService {
    _gridSubject = new BehaviorSubject<Grid | null>(null);
    grid$ = this._gridSubject.asObservable();
    selectedPlayerPosition: Position | null = null;
    selectedPlayer: Player | null = null;
    private readonly apiUrl = environment.serverUrl + '/game/start';

    constructor(
        private http: HttpClient,
        private socketService: SocketService,
        private playerMovementService: PlayerMovementService,
        private alertService: AlertService,
    ) {}

    loadGrid(roomId: string): void {
        this.http.post<Grid>(this.apiUrl, { roomId }).subscribe({
            next: (mapData) => {
                this._gridSubject.next(mapData);
                this.playerMovementService.setGrid(mapData);

                this.socketService.on(ActiveGameEvents.PlayerPath, (data: { player: Player; path: Path }) => {
                    this.playerMovementService.movePlayer(data.player, data.path);
                });
            },
            error: (error) => this.alertService.alert(error.error),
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
        this.selectedPlayerPosition = null;

        this.socketService.sendMessage(ActiveGameEvents.MovePlayer, {
            grid,
            player: this.selectedPlayer,
            position,
        });

        this.selectedPlayer = null;
    }

    getReachableTile(position: Position) {
        return this.playerMovementService.reachableTiles.find((t) => t.x === position.x && t.y === position.y);
    }

    getHighlightedTile(position: Position) {
        return this.playerMovementService.highlightedPath.positions.find((t) => t.x === position.x && t.y === position.y);
    }
}
