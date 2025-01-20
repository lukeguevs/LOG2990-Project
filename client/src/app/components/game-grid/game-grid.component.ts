import { Component, Input, OnInit, HostListener } from '@angular/core';
import { NgForOf, NgIf, NgOptimizedImage, NgStyle } from '@angular/common';
import { GridGame } from '@app/classes/grid';
import { DragDropService } from '@app/services/drag-drop.service';
// eslint-disable-next-line no-restricted-imports
import { TILE_IMAGES } from '../../../assets/images/imagePaths';

const GRID_SIZE_10 = 10;

@Component({
    selector: 'app-game-grid',
    standalone: true,
    templateUrl: './game-grid.component.html',
    styleUrls: ['./game-grid.component.scss'],
    imports: [NgStyle, NgForOf, NgIf, NgOptimizedImage],
})
export class GameGridComponent implements OnInit {
    @Input() clickedObject: string = 'TuileDeBase';
    isDragging: boolean = false;
    isDeleting: boolean = false;
    isMoving: boolean = false;

    draggedItem: HTMLElement;
    draggedItemCoords: number[] = [-1, -1];

    selectedGridSize: number = GRID_SIZE_10;

    grid: string[][];
    game: GridGame;

    constructor(private dragDropService: DragDropService) {}

    @HostListener('document:mousemove', ['$event'])
    onMouseMove(event: MouseEvent) {
        if (!this.isDragging) return;
        this.isMoving = true;

        let target = event.target as HTMLElement;
        if (target.tagName.toLowerCase() === 'img') {
            target = target.parentElement as HTMLElement;
        }
        if (target && target.classList.contains('tile')) {
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            const rowIndex = +target.getAttribute('data-row')!;
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            const colIndex = +target.getAttribute('data-col')!;
            this.updateTile(rowIndex, colIndex);
        }
    }

    @HostListener('document:dragend', ['$event'])
    onDragEnd(event: DragEvent) {
        const draggedItem = event.target as HTMLElement;
        if (draggedItem?.parentElement?.classList.contains('tile')) {
            event.preventDefault();
            draggedItem.style.opacity = '1';
            draggedItem.draggable = true;
            draggedItem.style.cursor = 'grab';
        }
    }

    @HostListener('document:mouseup', ['$event'])
    onMouseUp(event: MouseEvent) {
        event.preventDefault();
        this.isDragging = false;
        this.isMoving = false;
    }

    @HostListener('document:contextmenu', ['$event'])
    onContextMenu(event: MouseEvent) {
        event.preventDefault();
    }

    onDrop(event: DragEvent) {
        this.dragDropService.setIsDragging(false);
        const item = event.dataTransfer?.getData('text');
        let target = event.target as HTMLElement;
        if (target.tagName.toLowerCase() === 'img') {
            target = target.parentElement as HTMLElement;
        }
        if (item && target && target.classList.contains('tile')) {
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            const rowIndex = +target.getAttribute('data-row')!;
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            const colIndex = +target.getAttribute('data-col')!;
            this.grid[rowIndex][colIndex] += `,${item}`;
            if (rowIndex !== this.draggedItemCoords[0] || colIndex !== this.draggedItemCoords[1]) {
                this.grid[this.draggedItemCoords[0]][this.draggedItemCoords[1]] = this.getTileContent(
                    this.draggedItemCoords[0],
                    this.draggedItemCoords[1],
                );
            }
        }
    }

    allowDrop(event: DragEvent) {
        event.preventDefault();
    }

    onDragStart(event: DragEvent, rowIndex: number, colIndex: number, item: string): void {
        this.dragDropService.setIsDragging(true);
        event.dataTransfer?.setData('text', item);

        this.draggedItem = event.target as HTMLElement;
        this.draggedItemCoords = [rowIndex, colIndex];

        if (this.draggedItem) {
            this.draggedItem.style.opacity = '0.5';
            this.draggedItem.draggable = false;
        }
    }

    onMouseDown(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        if (event.button === 0 && this.clickedObject !== 'TuileDeBase') {
            this.isDragging = true;
            this.isDeleting = false;
        } else if (event.button === 2) {
            this.isDragging = true;
            this.isDeleting = true;
        } else {
            return;
        }

        if (rowIndex !== undefined && colIndex !== undefined) {
            this.updateTile(rowIndex, colIndex);
        }
        event.preventDefault();
    }

    ngOnInit() {
        // eslint-disable-next-line @typescript-eslint/no-shadow
        const state = window.history.state;

        if (state && state.grid) {
            this.game = state.grid;
            this.selectedGridSize = state.grid.size;
        } else {
            this.game = new GridGame(GRID_SIZE_10, '', 'classique');
        }
        this.grid = this.createNewGrid(this.game.grid);
    }

    createNewGrid(grid: string[][]) {
        return grid.map((row) => [...row]);
    }

    resetGrid() {
        this.isDeleting = true;
        this.isMoving = false;
        for (let rowIndex = 0; rowIndex < this.grid.length; rowIndex++) {
            const row = this.grid[rowIndex];
            for (let colIndex = 0; colIndex < row.length; colIndex++) {
                const tile = row[colIndex];
                if (tile.includes('item')) {
                    this.updateTile(rowIndex, colIndex);
                }
            }
        }
        this.grid = this.createNewGrid(this.game.grid);
        this.isDeleting = false;
    }

    updateTile(rowIndex: number, colIndex: number) {
        const id: string = this.getItem(rowIndex, colIndex)?.replace('tile-', '');
        if (id) {
            if (this.isDeleting) {
                const item = document.getElementById(id);
                if (item && !this.isMoving) {
                    item.style.opacity = '1';
                    item.draggable = true;
                    item.style.cursor = 'grab';
                    this.grid[rowIndex][colIndex] = this.getTileContent(rowIndex, colIndex);
                    return;
                } else {
                    this.grid[rowIndex][colIndex] = `TuileDeBase,${id}`;
                    return;
                }
            } else {
                this.grid[rowIndex][colIndex] = `${this.clickedObject},${id}`;
                return;
            }
        }
        this.grid[rowIndex][colIndex] = this.isDeleting ? 'TuileDeBase' : this.clickedObject;
    }

    getImage(rowIndex: number, colIndex: number): string {
        return TILE_IMAGES.get(this.getTileContent(rowIndex, colIndex)) as string;
    }

    getTileContent(rowIndex: number, colIndex: number): string {
        const tileContent = this.grid[rowIndex][colIndex];
        return tileContent.split(',')[0];
    }

    getItem(rowIndex: number, colIndex: number) {
        const tileContent = this.grid[rowIndex][colIndex];
        return tileContent.split(',')[1];
    }

    getTileSize(): string {
        return `calc(70vmin / ${this.selectedGridSize})`;
    }

    getId(rowIndex: number, colIndex: number): string {
        const item = this.getItem(rowIndex, colIndex);
        return item.startsWith('tile-') ? item : `tile-${item}`;
    }
}
