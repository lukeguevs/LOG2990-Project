import { CommonModule, NgOptimizedImage, NgStyle } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, ElementRef, EventEmitter, OnInit, Output } from '@angular/core';
import { AlertService } from '@app/services/alert.service';
import { PlayerMovementService } from '@app/services/player-movement.service';
import { PlayerService } from '@app/services/player.service';
import { AVATARS } from '@common/avatar';
import { TILE_IMAGES } from '@common/constants';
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

    private _grid: Grid;
    selectedPlayerPosition: Position | null = null;
    selectedPlayer: Player | null = null;

    private readonly apiUrl = environment.serverUrl + '/game/start';
    constructor(
        private playerService: PlayerService,
        private playerMovementService: PlayerMovementService,
        private http: HttpClient,
        private alertService: AlertService,
        private cdr: ChangeDetectorRef,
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
                    this.cdr.detectChanges();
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
            this.playerMovementService.reachableTiles = [];
            this.onTileUnhovered();
            
            const playerToMove = this.selectedPlayer;
            this.selectedPlayer = null;
    
            try {
                await this.playerMovementService.movePlayer(playerToMove, { x, y });
            } catch (error) {
                console.error(error);
            }
            this.selectedPlayerPosition = null;
            this.playerMovementService.highlightedPath = [];
            this.cdr.detectChanges();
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
        return `calc(90vmin / ${this._grid.gridSize})`;
    }

    getSize() {
        return this._grid.gridSize.toString();
    }
    
    onTileHovered(position: Position) {
        if (!this.selectedPlayer) return;

        this.playerMovementService.highlightedPath = this.playerMovementService.getShortestPath(this.selectedPlayer, position);
        this.cdr.detectChanges();
    }
    
    onTileUnhovered(event?: MouseEvent) {
        if (!this.playerMovementService.highlightedPath || this.playerMovementService.highlightedPath.length === 0) return;

        if (event && this.isMouseOutsideGrid(event) && !this.playerMovementService.isMoving) {
            this.playerMovementService.highlightedPath = [];
        } else {
            const lastTile = this.playerMovementService.highlightedPath[this.playerMovementService.highlightedPath.length - 1];
            this.playerMovementService.highlightedPath = lastTile ? [lastTile] : [];
        }
    
        this.cdr.detectChanges();
    }

    getReachableTile(position: Position) {
        return this.playerMovementService.reachableTiles.find(t => t.x === position.x && t.y === position.y);
    }

    getHighlightedTile(position: Position) {
        return this.playerMovementService.highlightedPath.find(t => t.x === position.x && t.y === position.y);
    }

    private isMouseOutsideGrid(event: MouseEvent): boolean {
        const gridElement = this.gridElementRef.nativeElement;
        if (!gridElement) return true;
    
        const rect = gridElement.getBoundingClientRect();
        return (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
        );
    }
}
