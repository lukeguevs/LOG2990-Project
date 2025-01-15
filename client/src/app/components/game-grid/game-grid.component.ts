import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgForOf, NgIf, NgStyle } from '@angular/common';

const GRID_SIZE_20 = 20;
const GRID_SIZE_15 = 15;
const GRID_SIZE_10 = 10;

@Component({
    selector: 'app-game-grid',
    standalone: true,
    templateUrl: './game-grid.component.html',
    styleUrls: ['./game-grid.component.scss'],
    imports: [NgStyle, NgForOf, NgIf],
})

//TO DO : faire une map (Tile (row,col) : type) pour update le visuel et faire en sorte de remettre a zero draggedOverTiles quand la tile est dropped
export class GameGridComponent {
    @Input() draggedItem: string = '';
    @Output() tileDropped = new EventEmitter<{ rowIndex: number; colIndex: number }>();

    gridSizes = [GRID_SIZE_20, GRID_SIZE_15, GRID_SIZE_10];
    selectedGridSize: number = GRID_SIZE_10;

    draggedOverTiles: Set<string> = new Set();

    getGrid() {
        const size = this.selectedGridSize;
        return Array(size)
            .fill(null)
            .map(() => Array(size).fill(null));
    }

    changeGridSize(size: number) {
        this.selectedGridSize = size;
    }

    onDragOver(event: DragEvent, rowIndex: number, colIndex: number) {
        event.preventDefault();
        const target = event.target as HTMLElement;

        const tileKey = `${rowIndex}-${colIndex}`;
        this.draggedOverTiles.add(tileKey);
        target.classList.add('highlight');
    }

    onDrop(event: DragEvent, rowIndex: number, colIndex: number) {
        event.preventDefault();
        const target = event.target as HTMLElement;
        target.classList.remove('highlight');

        this.tileDropped.emit({ rowIndex, colIndex });
        this.draggedOverTiles.clear();
    }

    onDragLeave(event: DragEvent, rowIndex: number, colIndex: number) {
        const target = event.target as HTMLElement;
        target.classList.remove('highlight');

        const tileKey = `${rowIndex}-${colIndex}`;
        this.draggedOverTiles.delete(tileKey);
    }

    isTileDragged(rowIndex: number, colIndex: number): boolean {
        const tileKey = `${rowIndex}-${colIndex}`;
        return this.draggedOverTiles.has(tileKey);
    }
}
