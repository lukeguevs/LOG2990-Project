import { Component } from '@angular/core';
import { NgForOf, NgStyle } from '@angular/common';

const GRID_SIZE_20 = 20;
const GRID_SIZE_15 = 15;
const GRID_SIZE_10 = 10;

@Component({
    selector: 'app-game-grid',
    standalone: true,
    templateUrl: './game-grid.component.html',
    styleUrls: ['./game-grid.component.scss'],
    imports: [NgStyle, NgForOf],
})
export class GameGridComponent {
    gridSizes = [GRID_SIZE_20, GRID_SIZE_15, GRID_SIZE_10];
    selectedGridSize: number = GRID_SIZE_10;

    getGrid() {
        const size = this.selectedGridSize;
        return Array(size)
            .fill(null)
            .map(() => Array(size).fill(null));
    }

    changeGridSize(size: number) {
        this.selectedGridSize = size;
    }
}
