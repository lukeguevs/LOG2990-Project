import { NgOptimizedImage, NgStyle } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltip } from '@angular/material/tooltip';
import { GridVerifier } from '@app/classes/gridVerifier';
import { BoardCell } from '@common/constants';
import html2canvas from 'html2canvas';
import { GridService } from '@app/services/grid-service.service';

@Component({
    selector: 'app-game-grid',
    standalone: true,
    templateUrl: './game-grid.component.html',
    styleUrls: ['./game-grid.component.scss'],
    imports: [NgStyle, NgOptimizedImage, MatTooltip],
})
export class GameGridComponent implements OnInit {
    @Output() visibilityChange = new EventEmitter<boolean>();
    id: string;
    grid: BoardCell[][] = [];

    constructor(
        private errorMessage: MatSnackBar,
        private gridService: GridService,
    ) {}

    getCursorStyle(): string {
        return this.gridService.getCursorStyle();
    }

    showError(message: string) {
        this.errorMessage.open(message, 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            verticalPosition: 'top',
        });
    }

    onDrop(event: DragEvent) {
        this.gridService.onDrop(event);
    }

    allowDrop(event: DragEvent) {
        this.gridService.allowDrop(event);
    }

    onDragStart(event: DragEvent, rowIndex: number, colIndex: number, item: string, itemDescription: string): void {
        this.gridService.onDragStart(event, rowIndex, colIndex, item, itemDescription);
    }

    onMouseUp(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        this.gridService.onMouseUp(event, rowIndex, colIndex);
    }

    onMouseDown(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        this.gridService.onMouseDown(event, rowIndex, colIndex);
    }

    ngOnInit() {
        this.gridService.init();
        this.gridService.grid$.subscribe((updatedGrid) => {
            this.grid = updatedGrid;
        });
    }

    resetGrid() {
        this.gridService.resetGrid();
    }

    getImage(rowIndex: number, colIndex: number): string {
        return this.gridService.getImage(rowIndex, colIndex);
    }

    getTileContent(rowIndex: number, colIndex: number): string {
        return this.gridService.getTileContent(rowIndex, colIndex);
    }

    getItem(rowIndex: number, colIndex: number) {
        return this.gridService.getItem(rowIndex, colIndex);
    }

    getItemImage(rowIndex: number, colIndex: number): string {
        return this.gridService.getItemImage(rowIndex, colIndex);
    }

    getItemDescription(rowIndex: number, colIndex: number) {
        return this.gridService.getItemDescription(rowIndex, colIndex);
    }

    getTileSize(): string {
        return `calc(70vmin / ${this.gridService.size})`;
    }

    getId(rowIndex: number, colIndex: number): string {
        return this.gridService.getId(rowIndex, colIndex);
    }

    getSize(): number {
        return this.gridService.size;
    }

    getIsTooltipVisible(): boolean {
        return this.gridService.isTooltipVisible;
    }

    async saveGrid() {
        const wrongGrid: BoardCell[][] = this.gridService.game.grid;
        this.gridService.game.grid = this.gridService.createNewGrid(this.grid);
        if (GridVerifier.validateGameMapFromFrontend(this.gridService.game)) {
            this.showError(GridVerifier.validateGameMapFromFrontend(this.gridService.game));
            this.gridService.game.grid = wrongGrid;
            return;
        }
        this.gridService.objectGrid.board = this.grid;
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
                this.gridService.objectGrid.imagePayload = imgData.split(',')[1];
                sessionStorage.setItem('gameToEdit', JSON.stringify(this.gridService.objectGrid));
            } catch (error) {
                alert(error);
            }
        }
    }
}
