import { TestBed } from '@angular/core/testing';
import { DragDropService } from '@app/services/drag-drop.service';
import { GAME_DATA, TileTypes } from '@common/constants';
import { take } from 'rxjs/operators';
import { GridService } from '@app/services/grid-service.service';
import { ItemId } from '@app/interfaces/items';

describe('GridService', () => {
    let service: GridService;
    let dragDropService: jasmine.SpyObj<DragDropService>;

    beforeEach(() => {
        const dragDropSpy = jasmine.createSpyObj('DragDropService', [
            'onDragStart',
            'onDragEnd',
            'setIsDragging',
            'setItemCounter',
            'setDraggable',
            'incrementItemCounter',
            'decrementItemCounter',
            'giveItemId',
        ]);

        TestBed.configureTestingModule({
            providers: [GridService, { provide: DragDropService, useValue: dragDropSpy }],
        });

        service = TestBed.inject(GridService);
        dragDropService = TestBed.inject(DragDropService) as jasmine.SpyObj<DragDropService>;
        sessionStorage.setItem('gameToEdit', JSON.stringify(GAME_DATA));
        service.init();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('Grid Initialization', () => {
        it('should initialize grid with correct size and set up items', () => {
            const itemArray = [ItemId.Item1, ItemId.Item7 + 'A'];
            const getItemSpy = spyOn(document, 'getElementById');
            jasmine.clock().install();
            for (const item of itemArray) {
                const mockData = JSON.parse(JSON.stringify(GAME_DATA));
                mockData.board[0][0].item.name = item;
                const mockItem = document.createElement('div');
                mockItem.id = item;
                getItemSpy.and.returnValue(mockItem);

                sessionStorage.setItem('gameToEdit', JSON.stringify(GAME_DATA));
                service.init();
                const TIMEOUT_WAIT = 20;
                jasmine.clock().tick(TIMEOUT_WAIT);
                service.grid$.pipe(take(1)).subscribe((grid) => {
                    expect(grid.length).toBe(GAME_DATA.gridSize);
                    expect(grid[0].length).toBe(GAME_DATA.gridSize);
                    expect(dragDropService.setDraggable).toHaveBeenCalled();
                    expect(dragDropService.decrementItemCounter).toHaveBeenCalled();
                });
            }
            jasmine.clock().uninstall();
        });

        it('should initialize grid with a created grid', () => {
            const mockData = JSON.parse(JSON.stringify(GAME_DATA));
            mockData.board = undefined;
            sessionStorage.setItem('gameToEdit', JSON.stringify(mockData));

            service.init();
            service.grid$.pipe(take(1)).subscribe((grid) => {
                expect(grid.length).toBe(GAME_DATA.gridSize);
                expect(grid[0].length).toBe(GAME_DATA.gridSize);
            });
        });
    });

    describe('Mouse Events', () => {
        let mockEvent: MouseEvent;

        beforeEach(() => {
            mockEvent = new MouseEvent('mousedown', {
                bubbles: true,
                cancelable: true,
                button: 0,
            });
        });

        it('should handle mouse down on left click', () => {
            const centerContent = document.createElement('div');
            centerContent.className = 'center-content';
            Object.defineProperty(mockEvent, 'target', { value: centerContent });

            service.clickedTile = TileTypes.ICE;
            service.onMouseDown(mockEvent, 0, 0);

            expect(service.isDragging).toBe(true);
            expect(service.isDeleting).toBe(false);
        });

        it('should handle mouse down on right click', () => {
            const centerContent = document.createElement('div');
            centerContent.className = 'center-content';
            const rightClickEvent = new MouseEvent('mousedown', {
                bubbles: true,
                cancelable: true,
                button: 2,
            });
            Object.defineProperty(rightClickEvent, 'target', { value: centerContent });

            service.onMouseDown(rightClickEvent, 0, 0);

            expect(service.isDragging).toBe(true);
            expect(service.isDeleting).toBe(true);
        });
    });

    describe('Drag and Drop Operations', () => {
        beforeEach(() => {
            service.draggedItemCoords = [0, 1];
            service.gridSubject.value[0][1].item.name = ItemId.Item5;
            service.gridSubject.value[0][1].item.description = 'desc';
        });

        it('should handle drag start', () => {
            const mockEvent = new DragEvent('dragstart');
            service.onDragStart(mockEvent, 0, 0, 'test-item', 'test description');

            expect(dragDropService.onDragStart).toHaveBeenCalledWith(mockEvent, 'test-item', 'test description');
            expect(service.draggedItemCoords).toEqual([0, 0]);
            expect(service.isTooltipVisible).toBe(true);
        });

        it('should handle drag end', () => {
            const mockEvent = new DragEvent('dragend');
            service.onDragEnd(mockEvent);

            expect(dragDropService.onDragEnd).toHaveBeenCalledWith(mockEvent);
            expect(service.isTooltipVisible).toBe(false);
        });

        it('should handle drop event', () => {
            const mockEvent = new DragEvent('drop');
            const mockDataTransfer = new DataTransfer();
            mockDataTransfer.setData('text', 'tile-item-1,test description');
            Object.defineProperty(mockEvent, 'dataTransfer', { value: mockDataTransfer });

            const targetParent = document.createElement('div');
            targetParent.className = 'tile';
            const targetElement = document.createElement('div');
            targetParent.setAttribute('data-row', '0');
            targetParent.setAttribute('data-col', '0');
            targetParent.appendChild(targetElement);
            Object.defineProperty(mockEvent, 'target', { value: targetElement });

            spyOn(service['gridSubject'], 'next');

            dragDropService.giveItemId.and.returnValue('tile-' + ItemId.Item1);

            service.onDrop(mockEvent);

            expect(dragDropService.setIsDragging).toHaveBeenCalledWith(false);
            service.grid$.pipe(take(1)).subscribe((grid) => {
                expect(grid[0][0].item.name).toBe(ItemId.Item1);
                expect(grid[0][0].item.description).toBe('test description');
                expect(grid[1][1].item.name).toBe('');
                expect(grid[1][1].item.description).toBe('');
            });
        });
    });

    describe('Grid Manipulation', () => {
        it('should update tile type', () => {
            service.clickedTile = TileTypes.ICE;
            service.isDeleting = false;

            service.updateTile(0, 0);

            service.grid$.pipe(take(1)).subscribe((grid) => {
                expect(grid[0][0].tile).toBe(TileTypes.ICE);
            });
        });

        it('should handle door toggle', () => {
            service.clickedTile = TileTypes.DOOR;
            service.isMoving = false;
            expect(service.toggleDoor(TileTypes.DEFAULT)).toBe(TileTypes.DOOR);
            expect(service.toggleDoor(TileTypes.DOOR)).toBe(TileTypes.OPENED_DOOR);
            service.isMoving = true;
            expect(service.toggleDoor(TileTypes.OPENED_DOOR)).toBe(TileTypes.DOOR);
            expect(service.toggleDoor(TileTypes.DEFAULT)).toBe(TileTypes.DEFAULT);
        });

        it('should call door toggle when dealing with doors', () => {
            service.clickedTile = TileTypes.DOOR;
            spyOn(service, 'toggleDoor');
            service.updateTile(0, 0);

            expect(service.toggleDoor).toHaveBeenCalled();
        });

        it('should reset grid to initial state', () => {
            service.game.grid.forEach((row) => {
                row.forEach((cell) => {
                    cell.tile = TileTypes.DEFAULT;
                    cell.item.name = ItemId.Item7;
                    cell.item.description = '';
                });
            });
            service.grid$.pipe(take(1)).subscribe((grid) => {
                grid[0][0].tile = TileTypes.ICE;
                grid[0][1].tile = TileTypes.OPENED_DOOR;
                grid[0][0].item.name = ItemId.Item1;
            });
            service.resetGrid();

            service.grid$.pipe(take(1)).subscribe((grid) => {
                grid.forEach((row) => {
                    row.forEach((cell) => {
                        expect(cell.tile).toBe(TileTypes.DEFAULT);
                        expect(cell.item.name).toBe(ItemId.Item7);
                        expect(cell.item.description).toBe('');
                    });
                });
            });
        });
    });

    describe('Item Management', () => {
        describe('updateItem', () => {
            beforeEach(() => {
                const mockItem = document.createElement('div');
                mockItem.setAttribute('id', ItemId.Item7 + 'A');
                spyOn(document, 'getElementById').and.callFake((id: string) => {
                    if (id === ItemId.Item7) {
                        return mockItem;
                    }
                    return null;
                });
                document.body.appendChild(mockItem);
            });
            it('should delete item placement', () => {
                service.gridSubject.value[0][0].item.name = ItemId.Item7 + 'A';
                service.isDeleting = true;
                service.isMoving = false;

                service.updateItem(0, 0);
                expect(service.gridSubject.value[0][0].item.name).toBe('');
            });

            it('should not change anything if not deleting', () => {
                service.gridSubject.value[0][0].item.name = ItemId.Item7 + 'A';
                service.isDeleting = false;

                service.updateItem(0, 0);
                expect(service.gridSubject.value[0][0].item.name).toBe(ItemId.Item7 + 'A');
            });
        });

        it('should get correct cursor style', () => {
            service.clickedTile = TileTypes.DEFAULT;
            expect(service.getCursorStyle()).toBe('grab');

            service.clickedTile = TileTypes.ICE;
            expect(service.getCursorStyle()).toBe('default');
        });
    });

    describe('Getters', () => {
        it('should return tile image', () => {
            expect(service.getImage(0, 0)).toBe('./assets/images/GroundTile.png');
        });

        it('should return item image', () => {
            service.gridSubject.value[0][0].item.name = ItemId.Item7 + 'A';
            expect(service.getItemImage(0, 0)).toBe('./assets/circles/7.png');
        });

        it('should return item description', () => {
            service.gridSubject.value[0][0].item.description = 'desc';
            expect(service.getItemDescription(0, 0)).toBe('');
            service.clickedTile = TileTypes.DEFAULT;
            expect(service.getItemDescription(0, 0)).toBe('desc');
        });

        it('should return item ID', () => {
            service.gridSubject.value[0][0].item.name = 'tile-' + ItemId.Item7;
            expect(service.getId(0, 0)).toBe('tile-' + ItemId.Item7);
            service.gridSubject.value[0][0].item.name = ItemId.Item7;
            expect(service.getId(0, 0)).toBe('tile-' + ItemId.Item7);
        });
    });

    describe('handle Tile Update', () => {
        let mockItem: HTMLElement;
        beforeEach(() => {
            mockItem = document.createElement('div');
            mockItem.setAttribute('id', ItemId.Item7 + 'A');
            spyOn(document, 'getElementById').and.callFake((id: string) => {
                if (id === ItemId.Item7) {
                    return mockItem;
                }
                return null;
            });
            document.body.appendChild(mockItem);
        });
        it('should call update tile if the clicked tile is not default', () => {
            service.isDeleting = false;
            service.clickedTile = TileTypes.ICE;
            const updateTileSpy = spyOn(service, 'updateTile');
            service.handleTileUpdate(mockItem, 0, 0);
            expect(updateTileSpy).toHaveBeenCalled();
        });
        it('should return the same grid', () => {
            service.isDeleting = true;
            service.handleTileUpdate(mockItem, 0, 0);
            service.gridSubject.value[0][0].tile = TileTypes.DOOR;
            expect(service.getTileContent(0, 0)).toBe(TileTypes.DOOR);
        });
        it('should put back the item if a Non-Terrain tile is put under', () => {
            service.isDeleting = false;
            service.gridSubject.value[0][0].item.name = ItemId.Item7;
            service.gridSubject.value[0][0].item.description = 'desc';
            service.clickedTile = TileTypes.DOOR;
            service.handleTileUpdate(mockItem, 0, 0);

            expect(dragDropService.setDraggable).toHaveBeenCalled();
            expect(dragDropService.incrementItemCounter).toHaveBeenCalled();
            expect(service.gridSubject.value[0][0].item.name).toBe('');
            expect(service.gridSubject.value[0][0].item.description).toBe('');
        });
    });
});
