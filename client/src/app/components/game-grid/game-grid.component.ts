import { NgOptimizedImage, NgStyle } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltip } from '@angular/material/tooltip';
import { GridGame } from '@app/classes/grid';
import { GridVerifier } from '@app/classes/gridVerifier';
import { DragDropService } from '@app/services/drag-drop.service';
import { BoardCell, GameSizes, Grid, NON_TERRAIN_TILES, TILE_IMAGES, TileTypes, ItemTypes } from '@common/constants';
import html2canvas from 'html2canvas';

@Component({
    selector: 'app-game-grid',
    standalone: true,
    templateUrl: './game-grid.component.html',
    styleUrls: ['./game-grid.component.scss'],
    imports: [NgStyle, NgOptimizedImage, MatTooltip],
})
export class GameGridComponent implements OnInit {
    @Input() clickedObject: TileTypes = TileTypes.DEFAULT;
    @Output() visibilityChange = new EventEmitter<boolean>();
    id: string;
    isDragging: boolean = false;
    isDeleting: boolean = false;
    isMoving: boolean = false;
    draggedItemCoords: number[] = [-1, -1];
    selectedGridSize: number = GameSizes.SMALL;
    isTooltipVisible: boolean = false;

    objectGrid: Grid;
    grid: BoardCell[][];
    game: GridGame;

    constructor(
        private dragDropService: DragDropService,
        private errorMessage: MatSnackBar,
    ) {}

    @HostListener('document:mousemove', ['$event'])
    onMouseMove(event: MouseEvent) {
        if (!this.isDragging) return;
        this.isMoving = true;
        let target = event.target as HTMLElement;

        if (this.isDragging) {
            if (target && target.parentElement?.classList.contains('tile')) {
                target = target.parentElement as HTMLElement;
                const rowIndex = target.getAttribute('data-row');
                const colIndex = target.getAttribute('data-col');
                if (rowIndex && colIndex) {
                    const existingItemId = this.grid[+rowIndex][+colIndex].item.name;
                    if (this.grid[+rowIndex][+colIndex].item.name.includes(ItemTypes.ITEM)) {
                        const existingItem = document.getElementById(existingItemId);
                        if (existingItem) {
                            this.handleTileUpdate(existingItem, +rowIndex, +colIndex);
                        }
                    }
                    this.updateTile(+rowIndex, +colIndex);
                }
            }
            event.preventDefault();
        }
    }

    @HostListener('document:dragend', ['$event'])
    onDragEnd(event: DragEvent) {
        this.dragDropService.onDragEnd(event);
        this.isTooltipVisible = false;
    }

    @HostListener('document:mouseup', ['$event'])
    onMouseUp(event: MouseEvent, rowIndex: number, colIndex: number) {
        if (this.isDeleting && !this.isMoving && event.button === 2) {
            this.updateItem(rowIndex, colIndex);
        }
        this.isDeleting = false;
        this.isDragging = false;
        this.isMoving = false;
        event.preventDefault();
    }

    @HostListener('document:contextmenu', ['$event'])
    onContextMenu(event: MouseEvent) {
        event.preventDefault();
    }

    @HostListener('document:mousedown', ['$event'])
    onMouseDown(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        const eventTarget = event.target as HTMLElement;
        if (eventTarget.closest('.center-content')) {
            if (event.button === 0 && this.clickedObject !== TileTypes.DEFAULT) {
                this.isDragging = true;
                this.isDeleting = false;
            } else if (event.button === 2) {
                this.isDragging = true;
                this.isDeleting = true;
            } else {
                return;
            }
            if (rowIndex !== undefined && colIndex !== undefined) {
                const existingItemId = this.grid[rowIndex][colIndex].item.name;
                if (this.grid[rowIndex][colIndex].item.name.includes(ItemTypes.ITEM)) {
                    let existingItem;
                    if (this.grid[rowIndex][colIndex].item.name.includes('item-7')) {
                        existingItem = document.getElementById('item-7');
                    } else existingItem = document.getElementById(existingItemId);
                    if (existingItem) {
                        this.handleTileUpdate(existingItem, rowIndex, colIndex);
                        return;
                    }
                }
                this.updateTile(rowIndex, colIndex);
            }
            event.preventDefault();
        }
    }

    getCursorStyle(): string {
        if (this.clickedObject !== TileTypes.DEFAULT) {
            return 'default';
        } else {
            return 'grab';
        }
    }

    showError(message: string) {
        this.errorMessage.open(message, 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            verticalPosition: 'top',
        });
    }

    onDrop(event: DragEvent) {
        this.dragDropService.setIsDragging(false);
        let item = event.dataTransfer?.getData('text')?.split(',')[0];
        const itemDescription = event.dataTransfer?.getData('text')?.split(',')[1];
        let target = event.target as HTMLElement;
        if (item && itemDescription && target.parentElement?.classList.contains('tile')) {
            target = target.parentElement as HTMLElement;
            const rowIndex = target?.getAttribute('data-row');
            const colIndex = target?.getAttribute('data-col');
            if (rowIndex && colIndex) {
                item = this.dragDropService.giveItemId(item, this.grid);
                this.grid[+rowIndex][+colIndex].item.name = item.replace('tile-', '');
                this.grid[+rowIndex][+colIndex].item.description = itemDescription;
                if (+rowIndex !== this.draggedItemCoords[0] || +colIndex !== this.draggedItemCoords[1]) {
                    this.grid[this.draggedItemCoords[0]][this.draggedItemCoords[1]].item.name = '';
                    this.grid[this.draggedItemCoords[0]][this.draggedItemCoords[1]].item.description = '';
                }
            }
        }
        this.isTooltipVisible = false;
    }

    allowDrop(event: DragEvent) {
        const target = event.target as HTMLElement;
        const tile = target.parentElement;
        if (NON_TERRAIN_TILES.includes(target.id as TileTypes) || (tile && tile.childElementCount > 1)) {
            return;
        }
        event.preventDefault();
    }

    onDragStart(event: DragEvent, rowIndex: number, colIndex: number, item: string, itemDescription: string): void {
        this.dragDropService.onDragStart(event, item, itemDescription);
        this.draggedItemCoords = [rowIndex, colIndex];
        this.isTooltipVisible = true;
    }

    ngOnInit() {
        const objectGrid = sessionStorage.getItem('gameToEdit');
        if (objectGrid && objectGrid !== 'undefined') {
            this.objectGrid = JSON.parse(objectGrid) as Grid;
            this.selectedGridSize = +this.objectGrid.gridSize;
            if (this.objectGrid.board) {
                this.game = new GridGame(this.objectGrid.board, this.objectGrid.gameMode);
            } else {
                this.game = new GridGame(+this.selectedGridSize, this.objectGrid.gameMode);
            }
        }
        this.grid = this.createNewGrid(this.game.grid);
    }

    createNewGrid(grid: BoardCell[][]): BoardCell[][] {
        this.dragDropService.setItemCounter(this.selectedGridSize);
        for (const row of grid) {
            for (const tile of row) {
                if (tile.item.name !== '') {
                    setTimeout(() => {
                        let item;
                        if (tile.item.name.includes('item-7')) {
                            item = document.getElementById('item-7');
                        } else item = document.getElementById(tile.item.name);
                        if (item) {
                            this.dragDropService.setDraggable(item, false);
                            if (/\d/.test(item.id)) {
                                this.dragDropService.decrementItemCounter();
                            }
                        }
                    }, 0);
                }
            }
        }
        return grid.map((row) =>
            row.map((tile) => ({
                tile: tile.tile,
                item: { ...tile.item },
            })),
        );
    }

    resetGrid() {
        this.isDeleting = true;
        this.isMoving = false;
        for (let rowIndex = 0; rowIndex < this.grid.length; rowIndex++) {
            const row = this.grid[rowIndex];
            for (let colIndex = 0; colIndex < row.length; colIndex++) {
                const tile = row[colIndex].item.name;
                this.updateTile(rowIndex, colIndex);
                if (tile.includes(ItemTypes.ITEM)) {
                    this.updateItem(rowIndex, colIndex);
                }
            }
        }
        this.grid = this.createNewGrid(this.game.grid);
        this.isDeleting = false;
    }

    updateItem(rowIndex: number, colIndex: number) {
        let id: string = this.getItem(rowIndex, colIndex)?.replace('tile-', '');
        if (id.includes('item-7')) {
            id = 'item-7';
        }
        if (id) {
            const item = document.getElementById(id);
            if (this.isDeleting) {
                if (item && !this.isMoving) {
                    this.dragDropService.setDraggable(item, true);
                    this.grid[rowIndex][colIndex].item.name = '';
                    this.grid[rowIndex][colIndex].item.description = '';
                    if (/\d/.test(item.id)) {
                        this.dragDropService.incrementItemCounter();
                    }
                } else {
                    this.grid[rowIndex][colIndex].item.name = id;
                    return;
                }
            } else {
                return;
            }
        }
    }

    updateTile(rowIndex: number, colIndex: number) {
        let cell = this.grid[rowIndex][colIndex].tile;

        if (!this.isDeleting) {
            if (this.clickedObject === TileTypes.DOOR && !this.isMoving) {
                cell = this.toggleDoor(cell);
            } else if (this.clickedObject) {
                cell = this.clickedObject;
            }
        } else {
            cell = TileTypes.DEFAULT;
        }

        this.grid[rowIndex][colIndex].tile = cell;
    }

    toggleDoor(cell: TileTypes) {
        if (cell !== TileTypes.DOOR && this.clickedObject === TileTypes.DOOR && !this.isMoving) {
            return TileTypes.DOOR;
        } else if (cell === TileTypes.DOOR && !this.isMoving) {
            return TileTypes.OPENED_DOOR;
        } else if (cell === TileTypes.OPENED_DOOR) {
            return TileTypes.DOOR;
        }
        return cell;
    }

    getImage(rowIndex: number, colIndex: number): string {
        return TILE_IMAGES.get(this.getTileContent(rowIndex, colIndex)) as string;
    }

    getItemImage(rowIndex: number, colIndex: number): string {
        let item = this.getItem(rowIndex, colIndex);
        item = item.replace('item-', '');
        item = item.replace('tile-', '');
        item = item.replace('StartingPoint-', '');
        if (item.match(/[1234567890]/)) {
            return './assets/circles/randomIcon.png';
        }
        return `./assets/circles/${item}.png`;
    }

    getTileContent(rowIndex: number, colIndex: number): string {
        return this.grid[rowIndex][colIndex].tile;
    }

    getItem(rowIndex: number, colIndex: number) {
        return this.grid[rowIndex][colIndex].item.name;
    }

    getItemDescription(rowIndex: number, colIndex: number) {
        if (this.clickedObject !== TileTypes.DEFAULT) return '';
        return this.grid[rowIndex][colIndex].item.description;
    }

    getTileSize(): string {
        return `calc(70vmin / ${this.selectedGridSize})`;
    }

    getId(rowIndex: number, colIndex: number): string {
        const item = this.getItem(rowIndex, colIndex);
        return item.startsWith('tile-') ? item : `tile-${item}`;
    }

    async saveGrid() {
        const wrongGrid: BoardCell[][] = this.game.grid;
        this.game.grid = this.createNewGrid(this.grid);
        if (GridVerifier.validateGameMapFromFrontend(this.game)) {
            this.showError(GridVerifier.validateGameMapFromFrontend(this.game));
            this.game.grid = wrongGrid;
            return;
        }
        this.objectGrid.board = this.grid;
        await this.takeScreenshot();
        this.visibilityChange.emit(true);
    }

    async takeScreenshot() {
        const grid = document.querySelector('.grid');
        if (grid) {
            try {
                const canvas = await html2canvas(grid as HTMLElement, {
                    useCORS: true,
                    scale: 1,
                });

                const imgData = canvas.toDataURL('image/png');
                this.objectGrid.imagePayload = imgData.split(',')[1];
                sessionStorage.setItem('gameToEdit', JSON.stringify(this.objectGrid));
            } catch (error) {
                alert(error);
            }
        }
    }

    private handleTileUpdate(existingItem: HTMLElement, rowIndex: number, colIndex: number) {
        if (this.isDeleting) {
            if (!this.grid[+rowIndex][+colIndex].item) {
                this.updateTile(rowIndex, colIndex);
                return;
            }
            return;
        }
        if (NON_TERRAIN_TILES.includes(this.clickedObject as TileTypes)) {
            this.dragDropService.setDraggable(existingItem, true);
            if (this.grid[+rowIndex][+colIndex]) {
                this.dragDropService.incrementItemCounter();
                this.grid[+rowIndex][+colIndex].item.name = '';
                this.grid[+rowIndex][+colIndex].item.description = '';
            }
        }

        if (NON_TERRAIN_TILES.includes(this.clickedObject as TileTypes) || this.clickedObject !== TileTypes.DEFAULT) {
            this.updateTile(rowIndex, colIndex);
            return;
        }
    }
}
