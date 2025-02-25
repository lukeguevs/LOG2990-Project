import { NgOptimizedImage, NgStyle } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ActionLogicService } from '@app/services/action-logic.service';
import { PlayerService } from '@app/services/player.service';
import { TILE_IMAGES } from '@common/constants';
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
        _id: '',
        gameMode: '',
        board: [],
        isHidden: false,
        name: '',
        description: '',
        gridSize: 10,
        imagePayload: '',
        lastModified: '',
    };

    constructor(
        private actionLogicService: ActionLogicService,
        private playerService: PlayerService,
    ) {}

    get board() {
        return this._grid.board;
    }

    ngOnInit() {
        const roomId = this.playerService.roomId;
        this.actionLogicService.onGameStarted().subscribe((mapData) => {
            console.log('Game started, map received:', mapData);
            this._grid = mapData;
            console.log('test:', this._grid);
        });
        this.actionLogicService.startGame(roomId);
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
