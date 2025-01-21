import { Component, Input, OnInit, HostListener, EventEmitter, Output } from '@angular/core';
import { NgForOf, NgIf, NgOptimizedImage, NgStyle } from '@angular/common';
import { GridGame } from '@app/classes/grid';
import { DragDropService } from '@app/services/drag-drop.service';
import html2canvas from 'html2canvas';
// eslint-disable-next-line no-restricted-imports
import { TILE_IMAGES } from '../../../assets/images/imagePaths';
import { GridTile } from '@app/classes/grid';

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
    @Output() visibilityChange = new EventEmitter<boolean>();
    id: string;
    isDragging: boolean = false;
    isDeleting: boolean = false;
    isMoving: boolean = false;
    draggedItemCoords: number[] = [-1, -1];
    selectedGridSize: number = GRID_SIZE_10;

    grid: GridTile[][];
    game: GridGame;

    constructor(private dragDropService: DragDropService) {}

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
                this.updateTile(+rowIndex, +colIndex);
            }
        }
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

    onDrop(event: DragEvent) {
        this.dragDropService.setIsDragging(false);
        const item = event.dataTransfer?.getData('text');
        let target = event.target as HTMLElement;
        if (item && target.parentElement?.classList.contains('tile')) {
            target = target.parentElement as HTMLElement;
            const rowIndex = target?.getAttribute('data-row');
            const colIndex = target?.getAttribute('data-col');
            if (rowIndex && colIndex) {
                this.grid[+rowIndex][+colIndex].item.name += `,${item}`;
                if (+rowIndex !== this.draggedItemCoords[0] || +colIndex !== this.draggedItemCoords[1]) {
                    this.grid[this.draggedItemCoords[0]][this.draggedItemCoords[1]].item.name = this.getItem(
                        this.draggedItemCoords[0],
                        this.draggedItemCoords[1],
                    );
                }
            }
        }
    }

    allowDrop(event: DragEvent) {
        event.preventDefault();
    }

    onDragStart(event: DragEvent, rowIndex: number, colIndex: number, item: string): void {
        this.dragDropService.onDragStart(event, item);
        this.draggedItemCoords = [rowIndex, colIndex];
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
            if (this.grid[rowIndex][colIndex].item.name.includes('item')) {
                this.updateItem(rowIndex, colIndex);
                return;
            }
            this.updateTile(rowIndex, colIndex);
        }
        event.preventDefault();
    }

    ngOnInit() {
        const size = sessionStorage.getItem('size');
        const mode = sessionStorage.getItem('mode');
        if (size) {
            this.selectedGridSize = +size;
        }
        if (mode) {
            this.game = new GridGame(this.selectedGridSize, '', mode);
        }
        this.grid = this.game.grid;
    }

    createNewGrid(grid: GridTile[][]): GridTile[][] {
        return grid.map((row) => 
            row.map((tile) => ({
                tile: { ...tile.tile },  
                item: { ...tile.item },
            }))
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
            if (this.isDeleting) {
                const item = document.getElementById(id);
                if (item && !this.isMoving) {
                    item.style.opacity = '1';
                    item.draggable = true;
                    item.style.cursor = 'grab';
                    this.grid[rowIndex][colIndex].item.name = '';
                    return;
                } else {
                    this.grid[rowIndex][colIndex].item.name = id;
                    return;
                }
            } else {
                this.grid[rowIndex][colIndex].item.name = this.clickedObject ;
                return;
            }
        }
    }

    updateTile(rowIndex: number, colIndex: number) {
        // check with the teacher if we could only close and open doors with a click and not a drag

        let cell = this.grid[rowIndex][colIndex].tile.name;

        if (cell !== 'Porte' && this.clickedObject === 'Porte' && !this.isDeleting && this.isMoving) {
<<<<<<< HEAD
            cell = 'Porte'
        }
        else if (cell === 'Porte' && this.clickedObject === 'Porte' && !this.isDeleting && !this.isMoving) {
=======
            this.grid[rowIndex][colIndex] = 'Porte';
            return;
        } else if (cell === 'Porte' && this.clickedObject === 'Porte' && !this.isDeleting && !this.isMoving) {
>>>>>>> c9423e319d5d28bd3bf20d024c0bdf0333d91e38
            cell = 'PorteOuverte';
        } else if (cell === 'PorteOuverte' && this.clickedObject === 'Porte' && !this.isDeleting) {
            cell = 'Porte';
        } else if (!this.isDeleting && this.clickedObject) cell = this.clickedObject;
        else if (!this.clickedObject && !this.isDeleting) return;
        else cell = 'TuileDeBase';

        this.grid[rowIndex][colIndex].tile.name = cell;
    }

    getImage(rowIndex: number, colIndex: number): string {
        return TILE_IMAGES.get(this.getTileContent(rowIndex, colIndex)) as string;
    }

    getTileContent(rowIndex: number, colIndex: number): string {
        const tileContent = this.grid[rowIndex][colIndex].tile.name;
        return tileContent.split(',')[0];
    }

    getItem(rowIndex: number, colIndex: number) {
        const tileContent = this.grid[rowIndex][colIndex].item.name;
        return tileContent.split(',')[1];
    }

    getTileSize(): string {
        return `calc(70vmin / ${this.selectedGridSize})`;
    }

    getId(rowIndex: number, colIndex: number): string {
        const item = this.getItem(rowIndex, colIndex);
        return item.startsWith('tile-') ? item : `tile-${item}`;
    }

    async saveGrid() {
        await this.takeScreenshot();
        sessionStorage.setItem('grid', JSON.stringify(this.grid));
        this.visibilityChange.emit(true);
    }

    async takeScreenshot() {
        const tiles = document.querySelectorAll('.tile');
        const container = document.createElement('div');

        container.style.display = 'grid';
        container.style.gridTemplateColumns = 'repeat(' + this.selectedGridSize + ', ' + this.getTileSize() + ')';
        document.body.appendChild(container);

        // Append each tile to the new container
        tiles.forEach((tile) => {
            container.appendChild(tile.cloneNode(true));
        });

        container.style.width = '70vmin';

        try {
            const canvas = await html2canvas(container, {
                useCORS: true,
                backgroundColor: null,
            });

            const imgData = canvas.toDataURL('image/png');
            const imagePayload = imgData.split(',')[1];
            alert(imagePayload);
            sessionStorage.setItem('image', imagePayload);
            // TODO : send the payload to the server and when the client asks
            //  for it send the payload and convert like this

            // const imgElement = document.createElement('img');
            // imgElement.src = `data:image/png;base64,${imagePayload}`;
            // imgElement.style.maxWidth = '100%';
            // imgElement.style.border = '1px solid black';
            // document.body.appendChild(imgElement);
        } catch (error) {
            alert(error);
        }
        container.parentNode?.removeChild(container);
    }
}
