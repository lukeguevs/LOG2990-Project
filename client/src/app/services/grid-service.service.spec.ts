import { TestBed } from '@angular/core/testing';
import { DragDropService } from '@app/services/drag-drop.service';
import { GAME_DATA, TileTypes } from '@common/constants';
import { take } from 'rxjs/operators';
import { GridService } from '@app/services/grid-service.service';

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
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('Grid Initialization', () => {
        beforeEach(() => {
            sessionStorage.setItem('gameToEdit', JSON.stringify(GAME_DATA));
        });

        it('should initialize grid with correct size', () => {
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
            sessionStorage.setItem('gameToEdit', JSON.stringify(GAME_DATA));
            service.init();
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
            sessionStorage.setItem('gameToEdit', JSON.stringify(GAME_DATA));
            service.init();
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
            mockDataTransfer.setData('text', 'test-item,test description');
            Object.defineProperty(mockEvent, 'dataTransfer', { value: mockDataTransfer });

            const targetParent = document.createElement('div');
            targetParent.className = 'tile';
            const targetElement = document.createElement('div');
            targetParent.setAttribute('data-row', '0');
            targetParent.setAttribute('data-col', '0');
            targetParent.appendChild(targetElement);
            Object.defineProperty(mockEvent, 'target', { value: targetElement });

            spyOn(service['gridSubject'], 'next');

            dragDropService.giveItemId.and.returnValue('item-1');

            service.onDrop(mockEvent);

            expect(dragDropService.setIsDragging).toHaveBeenCalledWith(false);
            service.grid$.pipe(take(1)).subscribe((grid) => {
                expect(grid[0][0].item.name).toBe('item-1');
                expect(grid[0][0].item.description).toBe('test description');
            });
        });
    });

    describe('Grid Manipulation', () => {
        beforeEach(() => {
            sessionStorage.setItem('gameToEdit', JSON.stringify(GAME_DATA));
            service.init();
        });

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
            expect(service.toggleDoor(TileTypes.OPENED_DOOR)).toBe(TileTypes.DOOR);
        });

        it('should reset grid to initial state', () => {
            service.game.grid.forEach((row) => {
                row.forEach((cell) => {
                    cell.tile = TileTypes.DEFAULT;
                    cell.item.name = '';
                    cell.item.description = '';
                });
            });
            service.resetGrid();

            service.grid$.pipe(take(1)).subscribe((grid) => {
                grid.forEach((row) => {
                    row.forEach((cell) => {
                        expect(cell.tile).toBe(TileTypes.DEFAULT);
                        expect(cell.item.name).toBe('');
                        expect(cell.item.description).toBe('');
                    });
                });
            });
        });
    });

    describe('Item Management', () => {
        beforeEach(() => {
            sessionStorage.setItem('gameToEdit', JSON.stringify(GAME_DATA));
            service.init();
        });

        it('should delete item placement', () => {
            const mockItem = document.createElement('div');
            mockItem.setAttribute('id', 'item-7A');
            spyOn(document, 'getElementById').and.callFake((id: string) => {
                if (id === 'item-7') {
                    return mockItem;
                }
                return null;
            });

            service.gridSubject.value[0][0].item.name = mockItem.id;
            service.isDeleting = true;
            service.isMoving = false;
            document.body.appendChild(mockItem);

            service.updateItem(0, 0);
            expect(service.gridSubject.value[0][0].item.name).toBe('');
            document.body.removeChild(mockItem);
        });

        it('should get correct cursor style', () => {
            service.clickedTile = TileTypes.DEFAULT;
            expect(service.getCursorStyle()).toBe('grab');

            service.clickedTile = TileTypes.ICE;
            expect(service.getCursorStyle()).toBe('default');
        });
    });
});
