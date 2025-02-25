import { NgOptimizedImage, NgStyle } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { TILE_IMAGES, TileTypes } from '@common/constants';
import { Grid } from '@common/interfaces';
import { AVATARS } from '@common/avatar';
import { Player } from '@common/interfaces';

@Component({
    selector: 'app-active-grid',
    standalone: true,
    templateUrl: './active-grid.component.html',
    styleUrls: ['./active-grid.component.scss'],
    imports: [NgStyle, NgOptimizedImage],
})
export class ActiveGridComponent implements OnInit {
    @Output() gridInitialized = new EventEmitter<Grid>();
    @Output() visibilityChange = new EventEmitter<boolean>();
    @Output() tileClick = new EventEmitter<{ x: number; y: number }>();

    private _grid: Grid = {
        _id :'',
        gameMode :'',
        board: [],
        isHidden: false,
        name: '',
        description: '',
        gridSize: '10',
        imagePayload: '',
        lastModified: '',
    };

    constructor(
    ) {}

    get board() {
        return this._grid.board;
    }

    ngOnInit() {
        const size = parseInt(this._grid.gridSize, 10);

        this._grid.board = Array.from({ length: size }, (_, y) =>
            Array.from({ length: size }, (_, x) => ({
              tile: TileTypes.DEFAULT,
              item: {
                name: '',
                description: '',
              },
              position: { x, y },
            }))
        );
        this.gridInitialized.emit(this._grid);
    }

    getTileImage(rowIndex: number, colIndex: number) {
        return TILE_IMAGES.get(this._grid.board[rowIndex][colIndex].tile) as string;
    }

    getPlayerImage(rowIndex: number, colIndex: number) {
        return AVATARS[0];
    }

    getTileSize() {
        return `calc(90vmin / ${this._grid.gridSize})`;
    }

    getSize() {
        return this._grid.gridSize;
    }

    onTileClick(x: number, y: number) {
        this.tileClick.emit({ x, y });
    }
}
