import { Component, Input, Output, EventEmitter, OnInit, HostListener } from '@angular/core';
import { NgForOf, NgStyle } from '@angular/common';
import { TILE_IMAGES } from 'src/assets/images/imagePaths';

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
export class GameGridComponent implements OnInit {
    @Input() clickedObject: string = '';
    @Output() tileDropped = new EventEmitter<{ rowIndex: number; colIndex: number }>();
    isDragging: boolean = false;
    isDeleting: boolean = false;

    selectedGridSize: number = GRID_SIZE_10;

    grid: string[][] = [];
    gameName: string = '';
    gameMode: string = '';
    mapSize: string = '';

    constructor() {
        this.initializeGrid();
    }

    @HostListener('document:mousedown', ['$event'])
    onMouseDown(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        if (event.button === 0) {
            this.isDragging = true;
            this.isDeleting = false;
        }
        if (event.button === 2) {
            this.isDragging = true;
            this.isDeleting = true;
        }

        if (rowIndex !== undefined && colIndex !== undefined) {
            this.updateTile(rowIndex, colIndex);
        }

        event.preventDefault();
    }
    @HostListener('document:mousemove', ['$event'])
    onMouseMove(event: MouseEvent) {
        if (!this.isDragging) return;

        const target = event.target as HTMLElement;
        if (target && target.classList.contains('tile')) {
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            const rowIndex = +target.getAttribute('data-row')!;
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            const colIndex = +target.getAttribute('data-col')!;
            this.updateTile(rowIndex, colIndex);
        }
    }
    @HostListener('document:mouseup', ['$event'])
    onMouseUp(event: MouseEvent) {
        event.preventDefault();
        this.isDragging = false;
    }

    @HostListener('document:contextmenu', ['$event'])
    onContextMenu(event: MouseEvent) {
        event.preventDefault();
    }

    ngOnInit() {
        const state = window.history.state;

        if (state) {
            this.gameName = state.gameName || '';
            this.gameMode = state.gameMode || '';
            this.mapSize = state.mapSize || '10x10';
        }

        this.setGridSize();

        this.initializeGrid();
    }

    setGridSize() {
        if (this.mapSize === '10x10') {
            this.selectedGridSize = GRID_SIZE_10;
        } else if (this.mapSize === '15x15') {
            this.selectedGridSize = GRID_SIZE_15;
        } else if (this.mapSize === '20x20') {
            this.selectedGridSize = GRID_SIZE_20;
        }
    }

    initializeGrid() {
        this.grid = Array.from(
            {
                length: this.selectedGridSize,
            },
            () => Array.from({ length: this.selectedGridSize }, () => 'TuileDeBase'),
        );
    }

    updateTile(rowIndex: number, colIndex: number) {
        let cell = this.grid[rowIndex][colIndex];

        if (cell === 'Porte' && this.clickedObject === 'Porte' && !this.isDeleting) cell = 'PorteOuverte';
        else if (cell === 'PorteOuverte' && this.clickedObject === 'Porte' && !this.isDeleting) cell = 'Porte';
        else if (!this.isDeleting && this.clickedObject) cell = this.clickedObject;
        else if (!this.clickedObject && !this.isDeleting) return;
        else cell = 'TuileDeBase';

        this.grid[rowIndex][colIndex] = cell;
    }

    onTileClick(rowIndex: number, colIndex: number) {
        this.updateTile(rowIndex, colIndex);
    }

    // getImage(rowIndex: number, colIndex: number) {
    //     return TILE_IMAGES.get(this.grid[rowIndex][colIndex]);
    // }

    getTileContent(rowIndex: number, colIndex: number): string {
        return this.grid[rowIndex][colIndex];
    }

    getTileSize(): string {
        return `calc(70vmin / ${this.selectedGridSize})`;
    }
}
