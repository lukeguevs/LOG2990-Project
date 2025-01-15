import { Component, Input, Output, EventEmitter } from '@angular/core';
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
    @Input() clickedObject: string = '';
    @Output() tileDropped = new EventEmitter<{ rowIndex: number; colIndex: number }>();
    isDragging: boolean = false;
    isDeleting: boolean = false;

    gridSizes = [GRID_SIZE_20, GRID_SIZE_15, GRID_SIZE_10];
    selectedGridSize: number = GRID_SIZE_10;

    grid: string[][] = [];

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

    updateTile(rowIndex: number, colIndex: number) {
        if (this.clickedObject) this.grid[rowIndex][colIndex] = this.isDeleting ? ' ' : this.clickedObject;
    }

    onMouseDown(event: MouseEvent, rowIndex: number, colIndex: number) {
        if (event.button === 0) {
            this.isDragging = true;
            this.updateTile(rowIndex, colIndex);
            this.isDeleting = false;
        }
        if (event.button === 2) {
            this.isDragging = true;
            this.isDeleting = true;
            this.updateTile(rowIndex, colIndex);
        }
        
    }

    onContextMenu(event: MouseEvent, rowIndex: number, colIndex: number) {
        event.preventDefault();
    }

    onMouseEnter(rowIndex: number, colIndex: number) {
        if (this.isDragging) this.updateTile(rowIndex, colIndex);
        
    }

    onTileClick(rowIndex: number, colIndex: number) {
        this.updateTile(rowIndex, colIndex);
    }

    getTileContent(rowIndex: number, colIndex: number): string {
        return this.grid[rowIndex][colIndex] || ' ';
    }

    getTileSize(): string {
        return `calc(80vmin / ${this.selectedGridSize})`;
    }
    onMouseUp() {
        this.isDragging = false;
    }
}
