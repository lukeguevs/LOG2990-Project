import { CommonModule, NgOptimizedImage, NgStyle } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { AlertService } from '@app/services/alert.service';
import { PlayerMovementService } from '@app/services/player-movement.service';
import { PlayerService } from '@app/services/player.service';
import { AVATARS } from '@common/avatar';
import { TILE_IMAGES } from '@common/constants';
import { Grid, Player, Position, Path } from '@common/interfaces';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { SocketService } from '@app/services/socket.service';
import { ActiveGameEvents } from '@common/gateway-events';

@Component({
    selector: 'app-active-grid',
    standalone: true,
    templateUrl: './active-grid.component.html',
    styleUrls: ['./active-grid.component.scss'],
    imports: [NgStyle, NgOptimizedImage, CommonModule],
})
export class ActiveGridComponent implements OnInit {
    @Output() gridInitialized = new EventEmitter<Grid>();
    @Output() visibilityChange = new EventEmitter<boolean>();

    selectedPlayerPosition: Position | null = null;
    selectedPlayer: Player | null = null;
    private _grid: Grid;

    private readonly apiUrl = environment.serverUrl + '/game/start';
    constructor(
        private playerService: PlayerService,
        private playerMovementService: PlayerMovementService,
        private http: HttpClient,
        private alertService: AlertService,
        private socketService: SocketService,
    ) {}

    get board() {
        return this._grid.board;
    }

    ngOnInit() {
        const roomId = this.playerService.roomId;
        this.playerMovementService.reachableTiles = [];

        this.uploadGame(roomId).subscribe({
            next: (mapData) => {
                this._grid = mapData;
                this.playerMovementService.setGrid(this._grid);

                this.playerMovementService.gridSubject$.subscribe((updatedGrid) => {
                    this._grid = { ...updatedGrid };
                });

                this.socketService.on(ActiveGameEvents.PlayerPath, (data: { player: Player; path: Path }) => {
                    this.playerMovementService.movePlayer(data.player, data.path);
                });
            },
            error: (error) => {
                this.alertService.alert(error);
            },
        });
    }

    async tileClick(event: { x: number; y: number }) {
        const { x, y } = event;
        const cell = this._grid.board[x][y];

        if (cell.player && !this.selectedPlayerPosition && this.isCurrentUserPlayer(event.x, event.y) && !this.playerMovementService.isMoving) {
            this.selectedPlayer = cell.player;
            this.selectedPlayerPosition = { x, y };
            await this.playerMovementService.getReachableTiles(this.selectedPlayer);
            return;
        }

        if (this.selectedPlayerPosition && this.selectedPlayer) {
            this.onTileUnhovered();

            if (
                (this.selectedPlayerPosition.x === x && this.selectedPlayerPosition.y === y) ||
                !this.playerMovementService.reachableTiles.find((t) => t.x === x && t.y === y)
            ) {
                this.playerMovementService.highlightedPath = { positions: [], cost: 0, turns: 0 };
                this.playerMovementService.reachableTiles = [];
                this.selectedPlayerPosition = null;
                this.selectedPlayer = null;
                return;
            }

            this.playerMovementService.reachableTiles = [];
            this.selectedPlayerPosition = null;

            this.socketService.sendMessage(ActiveGameEvents.MovePlayer, {
                grid: this._grid,
                player: this.selectedPlayer,
                position: { x, y },
            });

            this.selectedPlayer = null;
        }
    }

    getTileImage(rowIndex: number, colIndex: number) {
        return TILE_IMAGES.get(this._grid.board[rowIndex][colIndex].tile) as string;
    }

    getPlayerAvatar(rowIndex: number, colIndex: number): string {
        const player = this._grid.board[rowIndex][colIndex]?.player;

        if (!player?.avatar) return AVATARS[0].image;

        return AVATARS.find((avatar) => avatar.name === player.avatar)?.image as string;
    }

    getPlayerLastDirection(rowIndex: number, colIndex: number): string {
        const player = this._grid.board[rowIndex][colIndex]?.player;

        return player?.lastDirection || '';
    }

    getTileSize() {
        return `calc(97vmin / ${this._grid.gridSize})`;
    }

    getSize() {
        return this._grid.gridSize.toString();
    }

    onTileHovered(position: Position) {
        if (!this.selectedPlayer || this.playerMovementService.isMoving) return;

        this.playerMovementService.highlightedPath = this.playerMovementService.getShortestPath(this.selectedPlayer, position);
    }

    onTileUnhovered(event?: MouseEvent) {
        if (!this.playerMovementService.highlightedPath || this.playerMovementService.highlightedPath.positions.length === 0) return;

        if (event && !this.playerMovementService.isMoving) {
            this.playerMovementService.highlightedPath = { positions: [], cost: 0, turns: 0 };
        }
    }

    getReachableTile(position: Position) {
        return this.playerMovementService.reachableTiles.find((t) => t.x === position.x && t.y === position.y);
    }

    getHighlightedTile(position: Position) {
        return this.playerMovementService.highlightedPath.positions.find((t) => t.x === position.x && t.y === position.y);
    }

    isCurrentUserPlayer(rowIndex: number, colIndex: number): boolean {
        const player = this._grid.board[rowIndex][colIndex]?.player;
        return player?.id === this.playerService.player.id;
    }

    private uploadGame(roomId: string): Observable<Grid> {
        return this.http.post<Grid>(this.apiUrl, { roomId });
    }
}
