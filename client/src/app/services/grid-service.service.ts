import { Injectable } from '@angular/core';
import { ItemTypes, NON_TERRAIN_TILES, TileTypes } from '@common/constants';
import { BoardCell, Grid } from '@common/interfaces';
import { DragDropService } from '@app/services/drag-drop.service';
import { GridGame } from '@app/classes/grid';
import { BehaviorSubject, map, Observable, take, tap } from 'rxjs';
import { ItemId } from '@app/interfaces/items';
import { ItemService } from '@app/services/item.service';
import { Coords } from '@app/interfaces/coords';
import { DragStartEvent } from '@app/components/game-grid/game-grid.component';

@Injectable({
    providedIn: 'root',
})
export class GridService {
    grid$: Observable<BoardCell[][]>;
    private _game: GridGame;
    private _objectGrid: Grid;
    private _draggedItemCoords: number[] = [-1, -1];
    private _isDeleting: boolean = false;
    private _isDragging: boolean = false;
    private _isMoving: boolean = false;
    private _isTooltipVisible: boolean = false;
    private _clickedTile: TileTypes = TileTypes.ICE;
    private readonly _gridSubject: BehaviorSubject<BoardCell[][]>;
    constructor(
        private dragDropService: DragDropService,
        private itemService: ItemService,
    ) {
        this._gridSubject = new BehaviorSubject<BoardCell[][]>([]);
        this.grid$ = this._gridSubject.asObservable();
    }
    get game(): GridGame {
        return this._game;
    }
    get draggedItemCoords(): number[] {
        return this._draggedItemCoords;
    }
    get objectGrid() {
        return this._objectGrid;
    }
    get clickedTile(): TileTypes {
        return this._clickedTile;
    }
    get gridSubject(): BehaviorSubject<BoardCell[][]> {
        return this._gridSubject;
    }
    get isDragging() {
        return this._isDragging;
    }
    get isDeleting() {
        return this._isDeleting;
    }
    get isMoving() {
        return this._isMoving;
    }
    get isTooltipVisible() {
        return this._isTooltipVisible;
    }
    set isDeleting(value: boolean) {
        this._isDeleting = value;
    }
    set isMoving(value: boolean) {
        this._isMoving = value;
    }
    set clickedTile(value: TileTypes) {
        this._clickedTile = value;
    }
    set isDragging(value: boolean) {
        this._isDragging = value;
    }
    set draggedItemCoords(value: number[]) {
        this._draggedItemCoords = value;
    }
    onMouseMove(event: MouseEvent) {
        if (!this._isDragging) return;
        this._isMoving = true;
        let target = event.target as HTMLElement;
        if (this._isDragging) {
            if (target && target.parentElement?.classList.contains('tile')) {
                target = target.parentElement as HTMLElement;
                const rowIndex = target.getAttribute('data-row');
                const colIndex = target.getAttribute('data-col');
                if (rowIndex && colIndex) {
                    this.grid$
                        .pipe(
                            take(1),
                            tap((grid) => {
                                const existingItemId = this.itemService.getItemId(grid[+rowIndex][+colIndex].item.name);
                                if (grid[+rowIndex][+colIndex].item.name.includes(ItemTypes.ITEM)) {
                                    const existingItem = document.getElementById(existingItemId);
                                    if (existingItem) {
                                        this.handleTileUpdate(existingItem, { row: +rowIndex, col: +colIndex });
                                    }
                                }
                                this.updateTile({ row: +rowIndex, col: +colIndex });
                            }),
                        )
                        .subscribe();
                }
            }
            event.preventDefault();
        }
    }
    onDragEnd(event: DragEvent) {
        this.dragDropService.onDragEnd(event);
        this._isTooltipVisible = false;
    }
    onMouseUp(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        if (colIndex !== undefined && rowIndex !== undefined) {
            if (this._isDeleting && !this._isMoving && event.button === 2) {
                this.updateItem({ row: rowIndex, col: colIndex });
            }
        }
        this._isDeleting = false;
        this._isDragging = false;
        this._isMoving = false;
        event.preventDefault();
    }
    onContextMenu(event: MouseEvent) {
        event.preventDefault();
    }
    onMouseDown(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        const eventTarget = event.target as HTMLElement;
        if (eventTarget.closest('.center-content')) {
            if (event.button === 0 && this._clickedTile !== TileTypes.DEFAULT) {
                this._isDragging = true;
                this._isDeleting = false;
            } else if (event.button === 2) {
                this._isDragging = true;
                this._isDeleting = true;
            } else {
                return;
            }
            if (rowIndex !== undefined && colIndex !== undefined) {
                this.grid$
                    .pipe(
                        take(1),
                        tap((grid) => {
                            if (grid[rowIndex][colIndex].item.name.includes(ItemTypes.ITEM)) {
                                const existingItem = this.getElement(grid[rowIndex][colIndex].item.name);
                                if (existingItem) {
                                    this.handleTileUpdate(existingItem, { row: rowIndex, col: colIndex });
                                    this._gridSubject.next(grid);
                                    return;
                                }
                            }
                            this.updateTile({ row: rowIndex, col: colIndex });
                        }),
                    )
                    .subscribe();
            }
            event.preventDefault();
        }
        if (event.button === 2) {
            event.preventDefault();
        }
    }
    allowDrop(event: DragEvent) {
        const target = event.target as HTMLElement;
        const tile = target.parentElement;
        if (NON_TERRAIN_TILES.includes(target.id as TileTypes) || (tile && tile.childElementCount > 1)) {
            return;
        }
        event.preventDefault();
    }
    onDragStart(dragStartEvent: DragStartEvent): void {
        this.dragDropService.onDragStart(dragStartEvent.event, dragStartEvent.item, dragStartEvent.description);
        this._draggedItemCoords = [dragStartEvent.rowIndex, dragStartEvent.colIndex];
        this._isTooltipVisible = true;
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
                this.grid$
                    .pipe(
                        take(1),
                        map((grid) => {
                            if (item) item = this.dragDropService.giveItemId(item, grid);
                            const newGrid = [...grid];
                            if (item && item.includes('tile-')) {
                                if (+rowIndex !== this.draggedItemCoords[0] || +colIndex !== this.draggedItemCoords[1]) {
                                    if (newGrid[this._draggedItemCoords[0]]?.[this._draggedItemCoords[1]]) {
                                        newGrid[this._draggedItemCoords[0]][this._draggedItemCoords[1]].item.name = '';
                                        newGrid[this._draggedItemCoords[0]][this._draggedItemCoords[1]].item.description = '';
                                    }
                                }
                            }
                            if (item) newGrid[+rowIndex][+colIndex].item.name = item.replace('tile-', '');
                            newGrid[+rowIndex][+colIndex].item.description = itemDescription;
                            return newGrid;
                        }),
                    )
                    .subscribe((updatedGrid) => {
                        this._gridSubject.next(updatedGrid);
                    });
            }
        }
        this._isTooltipVisible = false;
    }
    createNewGrid(grid: BoardCell[][]): BoardCell[][] {
        this.dragDropService.setItemCounter(+this.objectGrid.gridSize);
        for (const row of grid) {
            for (const tile of row) {
                if (tile.item.name !== '') {
                    setTimeout(() => {
                        const item = this.getElement(tile.item.name);
                        if (item) {
                            this.dragDropService.setDraggable(item, false);
                            this.dragDropService.decrementObject(item);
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
    init() {
        const objectGrid = sessionStorage.getItem('gameToEdit');
        if (objectGrid && objectGrid !== 'undefined') {
            this._objectGrid = JSON.parse(objectGrid) as Grid;
            this._game = new GridGame(this._objectGrid.board ?? +this._objectGrid.gridSize, this._objectGrid.gameMode);
        }
        const newGrid = this.createNewGrid(this._game.grid);
        this._gridSubject.next(newGrid);
    }
    resetGrid() {
        this._isDeleting = true;
        this._isMoving = false;
        this.grid$.pipe(take(1)).subscribe((grid) => {
            for (let rowIndex = 0; rowIndex < grid.length; rowIndex++) {
                const row = grid[rowIndex];
                for (let colIndex = 0; colIndex < row.length; colIndex++) {
                    const tile = row[colIndex].item.name;
                    this.updateTile({ row: rowIndex, col: colIndex });
                    if (tile.includes(ItemTypes.ITEM)) {
                        this.updateItem({ row: rowIndex, col: colIndex });
                    }
                }
            }
            const newGrid = this.createNewGrid(this.game.grid);
            this._gridSubject.next(newGrid);
        });
        this._isDeleting = false;
    }
    getItem(coords: Coords): string {
        return this._gridSubject.getValue()[coords.row][coords.col].item.name;
    }
    dropDeleteItem() {
        this._isDeleting = true;
        this._isMoving = false;
        this.updateItem({ row: this._draggedItemCoords[0], col: this._draggedItemCoords[1] });
        this._isDeleting = false;
    }
    private updateItem(coords: Coords) {
        this.grid$.pipe(take(1)).subscribe((grid) => {
            let id: string = this.getItem(coords)?.replace('tile-', '');
            id = this.itemService.getItemId(id) as string;
            if (id) {
                const item = document.getElementById(id);
                if (this._isDeleting) {
                    if (item && !this._isMoving) {
                        this.dragDropService.setDraggable(item, true);
                        this.itemDeleteHelper(grid, item, coords);
                    }
                } else {
                    this._gridSubject.next(grid);
                    return;
                }
            }
            this._gridSubject.next(grid);
        });
    }
    private toggleDoor(cell: TileTypes) {
        if (cell !== TileTypes.DOOR && this._clickedTile === TileTypes.DOOR && !this._isMoving) {
            return TileTypes.DOOR;
        } else if (cell === TileTypes.DOOR && !this._isMoving) {
            return TileTypes.OPENED_DOOR;
        } else if (cell === TileTypes.OPENED_DOOR) {
            return TileTypes.DOOR;
        }
        return cell;
    }
    private getElement(id: string) {
        if (id.includes(ItemId.ItemStartingPointRed)) {
            return document.getElementById(ItemId.ItemStartingPointRed);
        } else if (id.includes(ItemId.Item7)) {
            return document.getElementById(ItemId.Item7);
        } else return document.getElementById(id);
    }
    private updateTile(coords: Coords) {
        this.grid$.pipe(take(1)).subscribe((grid) => {
            let cell = grid[coords.row][coords.col].tile;
            if (!this._isDeleting) {
                if (this.clickedTile === TileTypes.DOOR && !this._isMoving) {
                    cell = this.toggleDoor(cell);
                } else if (this.clickedTile) {
                    cell = this.clickedTile;
                }
            } else {
                cell = TileTypes.DEFAULT;
            }

            grid[coords.row][coords.col].tile = cell;
            this._gridSubject.next(grid);
        });
    }
    private handleTileUpdate(existingItem: HTMLElement, coords: Coords) {
        this.grid$
            .pipe(
                take(1),
                map((grid) => {
                    if (this._isDeleting) {
                        return grid;
                    }
                    if (NON_TERRAIN_TILES.includes(this._clickedTile as TileTypes)) {
                        this.dragDropService.setDraggable(existingItem, true);
                        if (grid[coords.row][coords.col]) {
                            this.itemDeleteHelper(grid, existingItem, coords);
                        }
                    }
                    if (NON_TERRAIN_TILES.includes(this._clickedTile as TileTypes) || this._clickedTile !== TileTypes.DEFAULT) {
                        this.updateTile(coords);
                    }
                    return grid;
                }),
            )
            .subscribe((updatedGrid) => {
                this._gridSubject.next(updatedGrid);
            });
    }
    private itemDeleteHelper(grid: BoardCell[][], item: HTMLElement, coords: Coords) {
        grid[coords.row][coords.col].item.name = '';
        grid[coords.row][coords.col].item.description = '';
        this.dragDropService.incrementObject(item);
    }
}
