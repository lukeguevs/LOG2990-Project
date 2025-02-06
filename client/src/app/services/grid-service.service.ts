import { Injectable } from '@angular/core';
import { BoardCell, Grid, ItemTypes, NON_TERRAIN_TILES, TILE_IMAGES, TileTypes } from '@common/constants';
import { DragDropService } from '@app/services/drag-drop.service';
import { GridGame } from '@app/classes/grid';
import { BehaviorSubject, map, Observable, take, tap } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class GridService {
    grid$: Observable<BoardCell[][]>;
    game: GridGame;
    size: number;
    mode: string;
    objectGrid: Grid;
    draggedItemCoords: number[] = [-1, -1];
    id: string;

    isDeleting: boolean = false;
    isDragging: boolean = false;
    isMoving: boolean = false;
    isTooltipVisible: boolean = false;

    clickedTile: TileTypes = TileTypes.ICE;

    gridSubject: BehaviorSubject<BoardCell[][]>;

    constructor(private dragDropService: DragDropService) {
        this.gridSubject = new BehaviorSubject<BoardCell[][]>([]);
        this.grid$ = this.gridSubject.asObservable();
    }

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
                    this.grid$
                        .pipe(
                            take(1),
                            tap((grid) => {
                                const existingItemId = grid[+rowIndex][+colIndex].item.name;
                                if (grid[+rowIndex][+colIndex].item.name.includes(ItemTypes.ITEM)) {
                                    const existingItem = document.getElementById(existingItemId);
                                    if (existingItem) {
                                        this.handleTileUpdate(existingItem, +rowIndex, +colIndex);
                                    }
                                }
                                this.updateTile(+rowIndex, +colIndex);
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
        this.isTooltipVisible = false;
    }

    onMouseUp(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        if (colIndex !== undefined && rowIndex !== undefined) {
            if (this.isDeleting && !this.isMoving && event.button === 2) {
                this.updateItem(rowIndex, colIndex);
            }
        }
        this.isDeleting = false;
        this.isDragging = false;
        this.isMoving = false;
        event.preventDefault();
    }

    onContextMenu(event: MouseEvent) {
        event.preventDefault();
    }

    onMouseDown(event: MouseEvent, rowIndex?: number, colIndex?: number) {
        const eventTarget = event.target as HTMLElement;
        if (eventTarget.closest('.center-content')) {
            if (event.button === 0 && this.clickedTile !== TileTypes.DEFAULT) {
                this.isDragging = true;
                this.isDeleting = false;
            } else if (event.button === 2) {
                this.isDragging = true;
                this.isDeleting = true;
            } else {
                return;
            }
            if (rowIndex !== undefined && colIndex !== undefined) {
                this.grid$
                    .pipe(
                        take(1),
                        tap((grid) => {
                            const existingItemId = grid[rowIndex][colIndex].item.name;
                            if (grid[rowIndex][colIndex].item.name.includes(ItemTypes.ITEM)) {
                                let existingItem;
                                if (grid[rowIndex][colIndex].item.name.includes('item-7')) {
                                    existingItem = document.getElementById('item-7');
                                } else existingItem = document.getElementById(existingItemId);
                                if (existingItem) {
                                    this.handleTileUpdate(existingItem, rowIndex, colIndex);
                                    this.gridSubject.next(grid);
                                    return;
                                }
                            }
                            this.updateTile(rowIndex, colIndex);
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

    onDragStart(event: DragEvent, rowIndex: number, colIndex: number, item: string, itemDescription: string): void {
        this.dragDropService.onDragStart(event, item, itemDescription);
        this.draggedItemCoords = [rowIndex, colIndex];
        this.isTooltipVisible = true;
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
                            if (item) newGrid[+rowIndex][+colIndex].item.name = item.replace('tile-', '');
                            newGrid[+rowIndex][+colIndex].item.description = itemDescription;
                            if (+rowIndex !== this.draggedItemCoords[0] || +colIndex !== this.draggedItemCoords[1]) {
                                if (newGrid[this.draggedItemCoords[0]]?.[this.draggedItemCoords[1]]) {
                                    newGrid[this.draggedItemCoords[0]][this.draggedItemCoords[1]].item.name = '';
                                    newGrid[this.draggedItemCoords[0]][this.draggedItemCoords[1]].item.description = '';
                                }
                            }
                            return newGrid;
                        }),
                    )
                    .subscribe((updatedGrid) => {
                        this.gridSubject.next(updatedGrid);
                    });
            }
        }
        this.isTooltipVisible = false;
    }

    createNewGrid(grid: BoardCell[][]): BoardCell[][] {
        this.dragDropService.setItemCounter(this.size);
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

    init() {
        const objectGrid = sessionStorage.getItem('gameToEdit');
        if (objectGrid && objectGrid !== 'undefined') {
            this.objectGrid = JSON.parse(objectGrid) as Grid;
            this.size = +this.objectGrid.gridSize;
            if (this.objectGrid.board) {
                this.game = new GridGame(this.objectGrid.board, this.objectGrid.gameMode);
            } else {
                this.game = new GridGame(+this.size, this.objectGrid.gameMode);
            }
        }
        const newGrid = this.createNewGrid(this.game.grid);
        this.gridSubject.next(newGrid);
    }

    resetGrid() {
        this.isDeleting = true;
        this.isMoving = false;
        this.grid$.pipe(take(1)).subscribe((grid) => {
            for (let rowIndex = 0; rowIndex < grid.length; rowIndex++) {
                const row = grid[rowIndex];
                for (let colIndex = 0; colIndex < row.length; colIndex++) {
                    const tile = row[colIndex].item.name;
                    this.updateTile(rowIndex, colIndex);
                    if (tile.includes(ItemTypes.ITEM)) {
                        this.updateItem(rowIndex, colIndex);
                    }
                }
            }
            const newGrid = this.createNewGrid(this.game.grid);
            this.gridSubject.next(newGrid);
        });
        this.isDeleting = false;
    }

    updateItem(rowIndex: number, colIndex: number) {
        this.grid$.pipe(take(1)).subscribe((grid) => {
            let id: string = this.getItem(rowIndex, colIndex)?.replace('tile-', '');
            if (id.includes('item-7')) {
                id = 'item-7';
            }
            if (id) {
                const item = document.getElementById(id);
                if (this.isDeleting) {
                    if (item && !this.isMoving) {
                        this.dragDropService.setDraggable(item, true);
                        grid[rowIndex][colIndex].item.name = '';
                        grid[rowIndex][colIndex].item.description = '';
                        if (/\d/.test(item.id)) {
                            this.dragDropService.incrementItemCounter();
                        }
                    } else {
                        grid[rowIndex][colIndex].item.name = id;
                        this.gridSubject.next(grid);
                        return;
                    }
                } else {
                    this.gridSubject.next(grid);
                    return;
                }
            }
            this.gridSubject.next(grid);
        });
    }

    toggleDoor(cell: TileTypes) {
        if (cell !== TileTypes.DOOR && this.clickedTile === TileTypes.DOOR && !this.isMoving) {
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
        if (item.includes('7')) {
            item = '7';
        }
        return `./assets/circles/${item}.png`;
    }

    getTileContent(rowIndex: number, colIndex: number): string {
        const grid = this.gridSubject.getValue();
        return grid[rowIndex][colIndex].tile;
    }

    getItem(rowIndex: number, colIndex: number): string {
        const grid = this.gridSubject.getValue();
        return grid[rowIndex][colIndex].item.name;
    }

    getItemDescription(rowIndex: number, colIndex: number): string {
        const grid = this.gridSubject.getValue();
        if (this.clickedTile !== TileTypes.DEFAULT) return '';
        return grid[rowIndex][colIndex].item.description;
    }

    getId(rowIndex: number, colIndex: number): string {
        const item = this.getItem(rowIndex, colIndex);
        return item.startsWith('tile-') ? item : `tile-${item}`;
    }

    updateTile(rowIndex: number, colIndex: number) {
        this.grid$.pipe(take(1)).subscribe((grid) => {
            let cell = grid[rowIndex][colIndex].tile;

            if (!this.isDeleting) {
                if (this.clickedTile === TileTypes.DOOR && !this.isMoving) {
                    cell = this.toggleDoor(cell);
                } else if (this.clickedTile) {
                    cell = this.clickedTile;
                }
            } else {
                cell = TileTypes.DEFAULT;
            }

            grid[rowIndex][colIndex].tile = cell;
            this.gridSubject.next(grid);
        });
    }

    getCursorStyle(): string {
        if (this.clickedTile !== TileTypes.DEFAULT) {
            return 'default';
        } else {
            return 'grab';
        }
    }

    handleTileUpdate(existingItem: HTMLElement, rowIndex: number, colIndex: number) {
        this.grid$
            .pipe(
                take(1),
                map((grid) => {
                    if (this.isDeleting) {
                        if (!grid[+rowIndex][+colIndex].item) {
                            this.updateTile(rowIndex, colIndex);
                            return grid;
                        }
                        return grid;
                    }
                    if (NON_TERRAIN_TILES.includes(this.clickedTile as TileTypes)) {
                        this.dragDropService.setDraggable(existingItem, true);
                        if (grid[+rowIndex][+colIndex]) {
                            this.dragDropService.incrementItemCounter();
                            grid[+rowIndex][+colIndex].item.name = '';
                            grid[+rowIndex][+colIndex].item.description = '';
                        }
                    }

                    if (NON_TERRAIN_TILES.includes(this.clickedTile as TileTypes) || this.clickedTile !== TileTypes.DEFAULT) {
                        this.updateTile(rowIndex, colIndex);
                    }
                    return grid;
                }),
            )
            .subscribe((updatedGrid) => {
                this.gridSubject.next(updatedGrid);
            });
    }
}
