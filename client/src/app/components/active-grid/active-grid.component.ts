import { CommonModule, NgOptimizedImage, NgStyle } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, EventEmitter, OnInit, Output } from '@angular/core';
import { AlertService } from '@app/services/alert.service';
import { PlayerMovementService } from '@app/services/player-movement.service';
import { PlayerService } from '@app/services/player.service';
import { AVATARS } from '@common/avatar';
import { TILE_IMAGES, TileTypes } from '@common/constants';
import { Grid, Player, Position } from '@common/interfaces';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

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
        private gridElementRef: ElementRef,
    ) {}

    get board() {
        return this._grid.board;
    }

    uploadGame(roomId: string): Observable<Grid> {
        return this.http.post<Grid>(this.apiUrl, { roomId });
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
            },
            error: (error) => {
                this.alertService.alert(error);
            },
        });
    }

    async tileClick(event: { x: number; y: number }) {
        const { x, y } = event;
        const cell = this._grid.board[x][y];

        if (cell.player && !this.selectedPlayerPosition) {
            this.selectedPlayer = cell.player;
            this.selectedPlayerPosition = { x, y };
            await this.playerMovementService.getReachableTiles(this.selectedPlayer);
            return;
        }

        if (this.selectedPlayerPosition && this.selectedPlayer) {
            this.onTileUnhovered();

            const playerToMove = this.selectedPlayer;
            this.selectedPlayer = null;

            if (
                (this.selectedPlayerPosition.x === x && this.selectedPlayerPosition.y === y) ||
                !this.playerMovementService.reachableTiles.find((t) => t.x === x && t.y === y)
            ) {
                this.playerMovementService.reachableTiles = [];
                this.selectedPlayerPosition = null;
                return;
            }

            this.playerMovementService.reachableTiles = [];
            this.selectedPlayerPosition = null;

            await this.playerMovementService.movePlayer(playerToMove, { x, y });

            this.playerMovementService.highlightedPath = [];
        }

        if ((cell.tile === TileTypes.DOOR || cell.tile === TileTypes.OPENED_DOOR) && this.isPlayerNextTo({ x, y })) {
            this.doorInteraction({ x, y });
            return;
        }
    }

    isDefined() {
        return this._grid;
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
        if (!this.selectedPlayer) return;

        this.playerMovementService.highlightedPath = this.playerMovementService.getShortestPath(this.selectedPlayer, position);
    }

    onTileUnhovered(event?: MouseEvent) {
        if (!this.playerMovementService.highlightedPath || this.playerMovementService.highlightedPath.length === 0) return;

        if (event && this.isMouseOutsideGrid(event) && !this.playerMovementService.isMoving) {
            this.playerMovementService.highlightedPath = [];
        } else {
            const lastTile = this.playerMovementService.highlightedPath[this.playerMovementService.highlightedPath.length - 1];
            this.playerMovementService.highlightedPath = lastTile ? [lastTile] : [];
        }
    }

    getReachableTile(position: Position) {
        return this.playerMovementService.reachableTiles.find((t) => t.x === position.x && t.y === position.y);
    }

    getHighlightedTile(position: Position) {
        return this.playerMovementService.highlightedPath.find((t) => t.x === position.x && t.y === position.y);
    }

    private isPlayerNextTo(position: Position): boolean {
        const neighbors = [
            { x: position.x + 1, y: position.y },
            { x: position.x - 1, y: position.y },
            { x: position.x, y: position.y + 1 },
            { x: position.x, y: position.y - 1 },
        ];

        return neighbors.some(({ x, y }) => {
            return this._grid.board[x]?.[y]?.player !== undefined;
        });
    }

    private doorInteraction(position: Position) {
        const cell = this._grid.board[position.x][position.y];
        if (cell.tile === TileTypes.DOOR) {
            cell.tile = TileTypes.OPENED_DOOR;
        } else if (cell.tile === TileTypes.OPENED_DOOR) {
            cell.tile = TileTypes.DOOR;
        }
    }

    private isMouseOutsideGrid(event: MouseEvent): boolean {
        const gridElement = this.gridElementRef.nativeElement;
        if (!gridElement) return true;

        const rect = gridElement.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    }
}
