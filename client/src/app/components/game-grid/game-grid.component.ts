import { NgOptimizedImage, NgStyle } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { GridGame } from '@app/classes/grid';
import { GridTile, Grid } from '@app/interfaces/gridTile';
import { DragDropService } from '@app/services/drag-drop.service';
import html2canvas from 'html2canvas';
// eslint-disable-next-line no-restricted-imports
import { MatSnackBar } from '@angular/material/snack-bar';
import { GridVerfier } from '@app/classes/gridVerifier';
// eslint-disable-next-line no-restricted-imports
import { TILE_IMAGES } from '../../../assets/images/imagePaths';

const GRID_SIZE_10 = 10;

@Component({
    selector: 'app-game-grid',
    standalone: true,
    templateUrl: './game-grid.component.html',
    styleUrls: ['./game-grid.component.scss'],
    imports: [NgStyle, NgOptimizedImage],
})
export class GameGridComponent implements OnInit {
    @Input() clickedObject: string = 'TuileDeBase';
    @Output() visibilityChange = new EventEmitter<boolean>();
    id: string;
    isDragging: boolean = false;
    isDeleting: boolean = false;
    isMoving: boolean = false;
    draggedItemCoords: number[] = [-1, -1];
    selectedGridSize: number = GRID_SIZE_10;
    nonTerrainTiles: string[] = ['Mur', 'Porte', 'PorteOuverte'];

    objectGrid: Grid;
    grid: GridTile[][];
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
        if (target && target.parentElement?.classList.contains('tile')) {
            target = target.parentElement as HTMLElement;
            const rowIndex = target.getAttribute('data-row');
            const colIndex = target.getAttribute('data-col');
            if (rowIndex && colIndex) {
                const existingItemId = this.grid[+rowIndex][+colIndex].item.name;
                if (this.grid[+rowIndex][+colIndex].item.name.includes('item')) {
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

    @HostListener('document:dragend', ['$event'])
    onDragEnd(event: DragEvent) {
        this.dragDropService.onDragEnd(event);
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

    showError(message: string) {
        this.errorMessage.open(message, 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            verticalPosition: 'top',
        });
    }

    onDrop(event: DragEvent) {
        this.dragDropService.setIsDragging(false);
        const item = event.dataTransfer?.getData('text');
        let target = event.target as HTMLElement;
        if (item && target.parentElement?.classList.contains('tile')) {
            target = target.parentElement as HTMLElement;
            const rowIndex = target?.getAttribute('data-row');
            const colIndex = target?.getAttribute('data-col');
            if (rowIndex && colIndex) {
                this.grid[+rowIndex][+colIndex].item.name = item;
                if (+rowIndex !== this.draggedItemCoords[0] || +colIndex !== this.draggedItemCoords[1]) {
                    this.grid[this.draggedItemCoords[0]][this.draggedItemCoords[1]].item.name = '';
                }
            }
        }
    }

    allowDrop(event: DragEvent) {
        const target = event.target as HTMLElement;
        if (this.nonTerrainTiles.includes(target.id)) {
            return;
        }
        event.preventDefault();
    }

    onDragStart(event: DragEvent, rowIndex: number, colIndex: number, item: string): void {
        this.dragDropService.onDragStart(event, item);
        this.draggedItemCoords = [rowIndex, colIndex];
    }

    private handleTileUpdate(existingItem: HTMLElement, rowIndex: number, colIndex: number) {
        if (this.isDeleting) {
            if (!this.grid[+rowIndex][+colIndex].item.name) {
                this.updateTile(rowIndex, colIndex);
                return;
            }
            this.updateItem(rowIndex, colIndex);
            return;
        }
        if (this.nonTerrainTiles.includes(this.clickedObject)) {
            existingItem.style.opacity = '1';
            existingItem.draggable = true;
            existingItem.style.cursor = 'grab';
            this.grid[+rowIndex][+colIndex].item.name = '';
        }
    
        if (!this.nonTerrainTiles.includes(this.clickedObject) || this.clickedObject !== 'TuileDeBase') {
            this.updateTile(rowIndex, colIndex);
            return;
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
            const existingItemId = this.grid[rowIndex][colIndex].item.name;
            if (this.grid[rowIndex][colIndex].item.name.includes('item')) {
                const existingItem = document.getElementById(existingItemId);
                if (existingItem) {
                    this.handleTileUpdate(existingItem, rowIndex, colIndex);
                    return;
                }
            }
            this.updateTile(rowIndex, colIndex);
        }
        event.preventDefault();
    }

    ngOnInit() {
        const objectGrid = sessionStorage.getItem('gameToEdit');
        if (objectGrid && objectGrid !== 'undefined') {
            this.objectGrid = JSON.parse(objectGrid) as Grid;
            this.selectedGridSize = +this.objectGrid.gridSize;
            if (this.objectGrid.board) {
                for (const row of this.objectGrid.board) {
                    for (const tile of row) {
                        if (tile.item.name !== '') {
                            setTimeout(() => {
                                const item = document.getElementById(tile.item.name);
                                if (item) {
                                    item.style.opacity = '0.25';
                                    item.draggable = false;
                                    item.style.cursor = 'default';
                                }
                            }, 0);
                        }
                    }
                }
                this.game = new GridGame(this.objectGrid.board, this.objectGrid.gameMode);
            } else {
                this.game = new GridGame(+this.selectedGridSize, this.objectGrid.gameMode);
            }
        }
        this.grid = this.game.grid;
    }

    createNewGrid(grid: GridTile[][]): GridTile[][] {
        return grid.map((row) =>
            row.map((tile) => ({
                tile: { ...tile.tile },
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
                if (tile.includes('item')) {
                    this.updateItem(rowIndex, colIndex);
                }
            }
        }
        this.grid = this.createNewGrid(this.game.grid);
        this.isDeleting = false;
    }

    updateItem(rowIndex: number, colIndex: number) {
        const id: string = this.getItem(rowIndex, colIndex)?.replace('tile-', '');
        if (id) {
            const item = document.getElementById(id);
            if (this.isDeleting) {
                if (item && !this.isMoving) {
                    item.style.opacity = '1';
                    item.draggable = true;
                    item.style.cursor = 'grab';
                    this.grid[rowIndex][colIndex].item.name = '';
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
        let cell = this.grid[rowIndex][colIndex].tile.name;

        if (!this.isDeleting) {
            if (this.clickedObject === 'Porte' && !this.isMoving) {
                cell = this.toggleDoor(cell);
            } else if (this.clickedObject) {
                cell = this.clickedObject;
            }
        } else {
            cell = 'TuileDeBase';
        }

        this.grid[rowIndex][colIndex].tile.name = cell;
    }

    toggleDoor(cell: string) {
        if (cell !== 'Porte' && this.clickedObject === 'Porte' && !this.isMoving) {
            return 'Porte';
        } else if (cell === 'Porte' && !this.isMoving) {
            return 'PorteOuverte';
        } else if (cell === 'PorteOuverte') {
            return 'Porte';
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
        return this.grid[rowIndex][colIndex].tile.name;
    }

    getItem(rowIndex: number, colIndex: number) {
        return this.grid[rowIndex][colIndex].item.name;
    }

    getTileSize(): string {
        return `calc(70vmin / ${this.selectedGridSize})`;
    }

    getId(rowIndex: number, colIndex: number): string {
        const item = this.getItem(rowIndex, colIndex);
        return item.startsWith('tile-') ? item : `tile-${item}`;
    }

    async saveGrid() {
        if (GridVerfier.validateGameMapFromFrontend(this.game)) {
            this.showError(GridVerfier.validateGameMapFromFrontend(this.game));
            return;
        }
        this.objectGrid.board = this.grid;
        this.visibilityChange.emit(true);
        await this.takeScreenshot();
    }

    async takeScreenshot() {
        const grid = document.querySelector('.grid');
        if (grid) {
            try {
                const canvas = await html2canvas(grid as HTMLElement, {
                    useCORS: true,
                    backgroundColor: null,
                });

                const imgData = canvas.toDataURL('image/png');
                const imagePayload = imgData.split(',')[1];
                alert(imagePayload);
                this.objectGrid.imagePayload = imagePayload;
                sessionStorage.setItem('gameToEdit', JSON.stringify(this.objectGrid));

                // TODO : send the payload to the server and when the client asks
                //  for it send the payload and convert like this

                // const imgElement = document.createElement('img');
                // imgElement.src = `data:image/png;base64,${imagePayload}`;
                // document.body.appendChild(imgElement);
            } catch (error) {
                alert(error);
            }
        }
    }

    private handleTileUpdate(existingItem: HTMLElement, rowIndex: number, colIndex: number) {
        if (this.isDeleting && !this.grid[+rowIndex][+colIndex].item.name) {
            this.updateTile(rowIndex, colIndex);
            return;
        }
        if (this.isDeleting) {
            this.updateItem(rowIndex, colIndex);
            return;
        }
        if (this.nonTerrainTiles.includes(this.clickedObject)) {
            existingItem.style.opacity = '1';
            existingItem.draggable = true;
            existingItem.style.cursor = 'grab';
            this.grid[+rowIndex][+colIndex].item.name = '';
        }

        if (!this.nonTerrainTiles.includes(this.clickedObject) || this.clickedObject !== 'TuileDeBase') {
            this.updateTile(rowIndex, colIndex);
            return;
        }
    }
}
