import { NgOptimizedImage, NgStyle } from '@angular/common';
import { Component, EventEmitter, HostListener, OnInit, Output } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import { GridVerifier } from '@app/classes/grid-verifier';
import { ItemId, itemImageMap } from '@app/interfaces/items';
import { Html2CanvasWrapper } from '@app/interfaces/wrappers';
import { GridService } from '@app/services/grid-service.service';
import { ItemService } from '@app/services/item.service';
import { TILE_IMAGES, TileTypes } from '@common/constants';
import { BoardCell } from '@common/interfaces';
import { AlertService } from '@app/services/alert.service';
import { Router } from '@angular/router';

export interface DragStartEvent {
    event: DragEvent;
    rowIndex: number;
    colIndex: number;
    item: string;
    description: string;
}

@Component({
    selector: 'app-game-grid',
    standalone: true,
    templateUrl: './game-grid.component.html',
    styleUrls: ['./game-grid.component.scss'],
    imports: [NgStyle, NgOptimizedImage, MatTooltip],
})
export class GameGridComponent implements OnInit {
    @Output() visibilityChange = new EventEmitter<boolean>();
    private _grid: BoardCell[][] = [];

    constructor(
        private alertService: AlertService,
        private gridService: GridService,
        private itemService: ItemService,
        private router: Router,
    ) {}

    get grid() {
        return this._grid;
    }

    @HostListener('document:keydown.enter', ['$event'])
    async saveGrid() {
        const wrongGrid: BoardCell[][] = this.gridService.game.grid;
        this.gridService.game.grid = this.gridService.createNewGrid(this.grid);
        if (GridVerifier.validateGameMapFromFrontend(this.gridService.game)) {
            this.alertService.alert(GridVerifier.validateGameMapFromFrontend(this.gridService.game));
            this.gridService.game.grid = wrongGrid;
            return;
        }
        this.gridService.objectGrid.board = this.grid;
        await this.takeScreenshot();
        this.visibilityChange.emit(true);
    }

    getCursorStyle(): string {
        if (this.gridService.clickedTile !== TileTypes.DEFAULT) {
            return 'default';
        } else {
            return 'grab';
        }
    }
    onDrop(event: DragEvent) {
        this.gridService.onDrop(event);
    }

    allowDrop(event: DragEvent) {
        this.gridService.allowDrop(event);
    }

    onDragStart(dragStartEvent: DragStartEvent): void {
        this.gridService.onDragStart(dragStartEvent);
    }

    onMouseUp(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        this.gridService.onMouseUp(event, rowIndex, colIndex);
    }

    onMouseDown(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        this.gridService.onMouseDown(event, rowIndex, colIndex);
    }

    ngOnInit() {
        try {
            this.gridService.init();
        } catch (error) {
            this.router.navigate(['/admin']);
        }
        this.gridService.grid$.subscribe((updatedGrid) => {
            this._grid = updatedGrid;
        });
    }

    resetGrid() {
        this.gridService.resetGrid();
    }

    getImage(rowIndex: number, colIndex: number): string {
        return TILE_IMAGES.get(this.getTileContent(rowIndex, colIndex)) as string;
    }

    getTileContent(rowIndex: number, colIndex: number): string {
        const grid = this.gridService.gridSubject.getValue();
        return grid[rowIndex][colIndex].tile;
    }

    getItem(rowIndex: number, colIndex: number) {
        return this.gridService.getItem({ row: rowIndex, col: colIndex });
    }

    getItemImage(rowIndex: number, colIndex: number): string {
        let item = this.getItem(rowIndex, colIndex);
        item = this.itemService.getItemId(item) as string;
        return itemImageMap[item as ItemId];
    }

    getItemDescription(rowIndex: number, colIndex: number): string {
        const grid = this.gridService.gridSubject.value;
        if (this.gridService.clickedTile !== TileTypes.DEFAULT) return '';
        return grid[rowIndex][colIndex].item.description;
    }

    getTileSize(): string {
        return `calc(70vmin / ${+this.gridService.objectGrid.gridSize})`;
    }

    getId(rowIndex: number, colIndex: number): string {
        const item = this.gridService.getItem({ row: rowIndex, col: colIndex });
        return item.startsWith('tile-') ? item : `tile-${item}`;
    }

    getSize(): number {
        return +this.gridService.objectGrid.gridSize;
    }

    getIsTooltipVisible(): boolean {
        return this.gridService.isTooltipVisible;
    }

    async takeScreenshot() {
        const grid = document.querySelector('.grid');
        if (grid) {
            try {
                const canvas = await Html2CanvasWrapper.html2canvas(grid as HTMLElement, {
                    useCORS: true,
                    scale: 1,
                });

                const imgData = canvas.toDataURL('image/png');
                this.gridService.objectGrid.imagePayload = imgData.split(',')[1];
                sessionStorage.setItem('gameToEdit', JSON.stringify(this.gridService.objectGrid));
            } catch (error) {
                alert(error);
            }
        }
    }
}
