import { CommonModule, NgOptimizedImage, NgStyle } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
import { PlayerService } from '@app/services/player/player.service';
import { AVATARS } from '@common/avatar';
import { TILE_IMAGES } from '@common/constants';
import { Directions } from '@common/enums';
import { Grid } from '@common/interfaces';
import { Position } from '@common/types';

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

    constructor(
        private activeGridService: ActiveGridService,
        private playerService: PlayerService,
        private playerMovementService: PlayerMovementService,
    ) {}

    get grid() {
        return this._grid;
    }
    ngOnInit() {
        this.activeGridService.loadGrid(this.playerService.roomId);
        this.activeGridService.grid$.subscribe((grid) => {
            if (grid) this._grid = grid;
        });
    }
    async tileClick(event: Position) {
        if (!this._grid) return;

        const position = event;
        const cell = this._grid.board[position.x][position.y];

        if (cell.player && !this.activeGridService.selectedPlayerPosition && !this.activeGridService.isMoving && this.isCurrentUserPlayer(position.x, position.y)) {
            this.activeGridService.selectPlayer(position);
        } 
        else if (this.activeGridService.selectedPlayer) {
            const path = this.playerMovementService.getShortestPath(this.activeGridService.selectedPlayer, position);
            this.activeGridService.moveSelectedPlayer(path);
        }
    }

    isDefined() {
        return this._grid;
    }

    getTileImage(rowIndex: number, colIndex: number) {
        return TILE_IMAGES.get(this._grid.board[rowIndex][colIndex].tile) as string;
    }

    getPlayerAvatar(rowIndex: number, colIndex: number): string {
        const player = this._grid?.board[rowIndex][colIndex]?.player;
        return player?.avatar ? AVATARS.find((avatar) => avatar.name === player.avatar)?.image ?? AVATARS[0].image : AVATARS[0].image;
    }

    getTileSize() {
        return `calc(97vmin / ${this._grid?.gridSize})`;
    }

    onTileHovered(position: Position) {
        if (!this.activeGridService.selectedPlayer || this.activeGridService.isMoving) return;
        this.playerMovementService.highlightedPath = this.playerMovementService.getShortestPath(this.activeGridService.selectedPlayer, position);
    }

    onTileUnhovered(event?: MouseEvent) {
        if (!this.playerMovementService.highlightedPath || this.playerMovementService.highlightedPath.positions.length === 0) return;

        if (event && !this.activeGridService.isMoving) {
            this.playerMovementService.highlightedPath = { positions: [], cost: 0, turns: 0 };
        }
    }

    getReachableTile(position: Position) {
        return this.activeGridService.getReachableTile(position);
    }

    getHighlightedTile(position: Position) {
        return this.activeGridService.getHighlightedTile(position);
    }

    isCurrentUserPlayer(rowIndex: number, colIndex: number): boolean {
        const player = this.grid?.board[rowIndex][colIndex]?.player;
        return player?.id === this.playerService.player.id;
    }

    getPlayerLastDirection(rowIndex: number, colIndex: number): string {
        return this.grid?.board?.[rowIndex]?.[colIndex]?.player?.lastDirection || Directions.RIGHT;
    }
}
