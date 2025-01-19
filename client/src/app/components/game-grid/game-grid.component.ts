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
        const id = event.dataTransfer?.getData('text');
        // @ts-ignore
        const draggedItem = document.getElementById(id);
        setTimeout(() => {
            const didNotDrop = this.dragDropService.getIsDragging();
            if (didNotDrop) {
                if (draggedItem) {
                    draggedItem.style.opacity = '1';
                    draggedItem.draggable = true;
                    draggedItem.style.cursor = 'grab';
                }
            }
            this.dragDropService.setIsDragging(false);
        }, 0);
        this.draggedItem?.parentNode?.removeChild(this.draggedItem);
        event.stopPropagation();
        event.preventDefault();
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
        }
        this.draggedItem?.parentNode?.removeChild(this.draggedItem);
        event.stopPropagation();
    }

    allowDrop(event: DragEvent) {
        event.preventDefault();
    }

    onDragStart(event: DragEvent, item: string): void {
        this.dragDropService.setIsDragging(true);
        event.dataTransfer?.setData('text', item);

        this.draggedItem = event.target as HTMLElement;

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
        this.grid = this.createNewGrid(this.game.grid);
    }

    updateTile(rowIndex: number, colIndex: number) {
        const id: string = this.getItem(rowIndex, colIndex);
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
}
