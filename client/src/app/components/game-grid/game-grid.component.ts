import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgForOf, NgStyle } from '@angular/common';

const GRID_SIZE_20 = 20;
const GRID_SIZE_15 = 15;
const GRID_SIZE_10 = 10;

const WAIT_TIME = 1;

@Component({
    selector: 'app-game-grid',
    standalone: true,
    templateUrl: './game-grid.component.html',
    styleUrls: ['./game-grid.component.scss'],
    imports: [NgStyle, NgForOf],
})
export class GameGridComponent {
    @Input() draggedItem: string = '';
    @Output() tileDropped = new EventEmitter<{ rowIndex: number; colIndex: number }>();

    gridSizes = [GRID_SIZE_20, GRID_SIZE_15, GRID_SIZE_10];
    selectedGridSize: number = GRID_SIZE_20;

    grid: string[][] = [];
    private dragTimeout: unknown;

    constructor() {
        this.initializeGrid();
    }

    initializeGrid() {
        this.grid = Array.from({ length: this.selectedGridSize }, () => Array.from({ length: this.selectedGridSize }, () => ' '));
    }

    changeGridSize(size: number) {
        this.selectedGridSize = size;
        this.initializeGrid();
    }

    onDragOver(event: DragEvent, rowIndex: number, colIndex: number) {
        event.preventDefault();
        if (this.dragTimeout) {
            // @ts-ignore
            clearTimeout(this.dragTimeout);
        }

        this.dragTimeout = setTimeout(() => {
            if (this.draggedItem === 'Tile Delete') {
                this.grid[rowIndex][colIndex] = ' ';
            } else {
                this.grid[rowIndex][colIndex] = this.draggedItem;
            }
        }, WAIT_TIME);
    }

    getTileContent(rowIndex: number, colIndex: number): string {
        return this.grid[rowIndex][colIndex] || 'Base Tile';
    }

    getTileSize(): string {
        return `calc(80vmin / ${this.selectedGridSize})`;
    }
}
