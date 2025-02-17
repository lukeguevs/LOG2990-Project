import { NgOptimizedImage, NgStyle } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { TILE_IMAGES, TileTypes } from '@common/constants';
// import { ItemService } from '@app/services/item.service';
import { Grid } from '@common/interfaces';

@Component({
    selector: 'app-active-grid',
    standalone: true,
    templateUrl: './active-grid.component.html',
    styleUrls: ['./active-grid.component.scss'],
    imports: [NgStyle, NgOptimizedImage],
})
export class ActiveGridComponent implements OnInit {
    @Output() visibilityChange = new EventEmitter<boolean>();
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

        this._grid.board = Array.from({ length: size }, () =>
            Array.from({ length: size }, () => ({
                tile: TileTypes.DEFAULT,
                item: {
                    name: '',
                    description: '',
                },
            }))
        );
    }

    getTileImage(rowIndex: number, colIndex: number) {
        return TILE_IMAGES.get(this._grid.board[rowIndex][colIndex].tile) as string;
    }

    getTileSize() {
        return `calc(90vmin / ${this._grid.gridSize})`;
    }

    getSize() {
        return this._grid.gridSize;
    }

    

    
}
