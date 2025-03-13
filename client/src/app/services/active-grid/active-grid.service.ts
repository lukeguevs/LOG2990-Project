import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents } from '@common/gateway-events';
import { Grid, Player, Path, PlayerNextPosition } from '@common/interfaces';
import { Position } from '@common/types';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class ActiveGridService {
    roomId: string;
    _gridSubject = new BehaviorSubject<Grid | null>(null);
    grid$ = this._gridSubject.asObservable();
    selectedPosition: Position | null = null;
    selectedPlayer: Player | null = null;
    isMoving: boolean;
    private readonly apiUrl = environment.serverUrl + '/game/start';

    constructor(
        private http: HttpClient,
        private socketService: SocketService,
        private playerMovementService: PlayerMovementService,
        private alertService: AlertService,
    ) {}

    loadGrid(roomId: string): void {
        this.roomId = roomId;
        this.http.post<Grid>(this.apiUrl, { roomId }).subscribe({
            next: (mapData) => {
                this._gridSubject.next(mapData);
                this.playerMovementService.setGrid(mapData);

                this.socketService.on<PlayerNextPosition>(ActiveGameEvents.PlayerStartedMoving, () => {
                    this.isMoving = true;
                });

                this.socketService.on<PlayerNextPosition>(ActiveGameEvents.PlayerNextPosition, (data) => {
                    this.playerMovementService.movePlayer(data.player, data.nextPosition);
                });

                this.socketService.on<PlayerNextPosition>(ActiveGameEvents.PlayerStoppedMoving, () => {
                    this.isMoving = false;
                });
            },
            error: (error) => this.alertService.alert(error.error),
        });
    }

    handleClick(event: MouseEvent, position: Position, grid: Grid, isCurrentUserPlayer: (x: number, y: number) => boolean) {
        if (!grid) return;
    
        const cell = grid.board[position.x][position.y];
    
        if (event.button === 0 && cell.player && !this.selectedPosition && !this.isMoving && isCurrentUserPlayer(position.x, position.y)) {
            this.selectPlayer(position);
        } 
        else if (event.button === 0 && this.selectedPlayer) {
            const path = this.playerMovementService.getShortestPath(this.selectedPlayer, position);
            this.moveSelectedPlayer(path);
        }
    }

    selectPlayer(position: Position): void {
        const grid = this._gridSubject.value;
        if (!grid) return;

        const cell = grid.board[position.x][position.y];
        if (cell.player && !this.selectedPosition) {
            this.selectedPlayer = cell.player;
            this.selectedPosition = position;
            this.playerMovementService.getReachableTiles(this.selectedPlayer);
        }
    }

    moveSelectedPlayer(path: Path): void {
        if (!this.selectedPlayer || !this.selectedPosition) return;

        const grid = this._gridSubject.value;
        if (!grid) return;

        this.playerMovementService.reachableTiles = [];
        this.selectedPosition = null;

        this.socketService.sendMessage(ActiveGameEvents.MovePlayer, {
            roomId: this.roomId,
            grid,
            player: this.selectedPlayer,
            path,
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
