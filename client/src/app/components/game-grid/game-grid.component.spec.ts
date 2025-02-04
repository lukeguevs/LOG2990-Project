import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GridGame } from '@app/classes/grid';
import { GridVerifier } from '@app/classes/gridVerifier';
import { DragDropService } from '@app/services/drag-drop.service';
import { BoardCell, GameSizes, Grid, TileTypes } from '@common/constants';
import { GameGridComponent } from './game-grid.component';

describe('GameGridComponent', () => {
    let component: GameGridComponent;
    let fixture: ComponentFixture<GameGridComponent>;
    let dragDropServiceSpy: jasmine.SpyObj<DragDropService>;
    let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

    const mockGrid: Grid = {
        _id: '1',
        name: 'Test Grid',
        description: 'Test Description',
        isHidden: false,
        gridSize: GameSizes.SMALL.toString(),
        gameMode: 'Classic',
        board: [[{ tile: TileTypes.DEFAULT, item: { name: 'item-7', description: '' } }]],
        imagePayload: 'test-image-payload',
        lastModified: new Date().toISOString(),
    };

    beforeEach(async () => {
        dragDropServiceSpy = jasmine.createSpyObj('DragDropService', [
            'setItemCounter',
            'setDraggable',
            'decrementItemCounter',
            'onDragEnd',
            'setIsDragging',
            'onDragStart',
            'incrementItemCounter',
            'giveItemId',
        ]);
        snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);

        spyOn(sessionStorage, 'getItem').and.returnValue(JSON.stringify(mockGrid));

        await TestBed.configureTestingModule({
            imports: [GameGridComponent],
            providers: [
                { provide: DragDropService, useValue: dragDropServiceSpy },
                { provide: MatSnackBar, useValue: snackBarSpy },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(GameGridComponent);
        component = fixture.componentInstance;
        component.game = new GridGame(GameSizes.SMALL, 'Classic');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('Initialization', () => {
        it('should initialize with default values', () => {
            expect(component.clickedObject).toBe(TileTypes.DEFAULT);
            expect(component.isDragging).toBeFalse();
            expect(component.isDeleting).toBeFalse();
            expect(component.isMoving).toBeFalse();
            expect(component.draggedItemCoords).toEqual([-1, -1]);
            expect(component.selectedGridSize).toBe(GameSizes.SMALL);
        });
    });

    describe('Tile operations', () => {
        it('should update tile on mouse down', () => {
            const event = new MouseEvent('mousedown', { button: 0 });
            const mockTarget = document.createElement('div');
            mockTarget.className = 'center-content';
            Object.defineProperty(event, 'target', { value: mockTarget, enumerable: true });
            component.clickedObject = TileTypes.WATER;
            component.grid = [[{ tile: TileTypes.DEFAULT, item: { name: '', description: '' } }]];
            component.onMouseDown(event, 0, 0);
            expect(component.grid[0][0].tile).toBe(TileTypes.WATER);
        });

        it('should toggle door correctly', () => {
            component.clickedObject = TileTypes.DOOR;
            expect(component.toggleDoor(TileTypes.DEFAULT)).toBe(TileTypes.DOOR);
            expect(component.toggleDoor(TileTypes.DOOR)).toBe(TileTypes.OPENED_DOOR);
            expect(component.toggleDoor(TileTypes.OPENED_DOOR)).toBe(TileTypes.DOOR);
        });
    });

    describe('UI interactions', () => {
        it('should get correct cursor style', () => {
            component.clickedObject = TileTypes.DEFAULT;
            expect(component.getCursorStyle()).toBe('grab');
            component.clickedObject = TileTypes.WATER;
            expect(component.getCursorStyle()).toBe('default');
        });

        it('should show error message', () => {
            const errorMsg = 'Test error';
            component.showError(errorMsg);
            expect(snackBarSpy.open).toHaveBeenCalledWith(errorMsg, 'Close', jasmine.any(Object));
        });
    });

    describe('Grid operations', () => {
        it('should reset grid', () => {
            component.grid = [[{ tile: TileTypes.WATER, item: { name: 'item-1', description: 'desc' } }]];
            component.resetGrid();
            expect(component.grid[0][0].tile).toBe(TileTypes.DEFAULT);
            expect(component.grid[0][0].item.name).toBe('item-7');
            expect(component.grid[0][0].item.description).toBe('');
            expect(dragDropServiceSpy.setItemCounter).toHaveBeenCalled();
        });
        describe('createNewGrid', () => {
            beforeEach(() => {
                jasmine.clock().install();
            });

            afterEach(() => {
                jasmine.clock().uninstall();
            });

            it('should set draggable and decrement item counter for items with numbers', () => {
                const mockGridTest: BoardCell[][] = [
                    [
                        {
                            tile: TileTypes.DEFAULT,
                            item: { name: 'item-1', description: '' },
                        },
                    ],
                ];
                const mockItem = document.createElement('div');
                mockItem.id = 'item-1';

                spyOn(document, 'getElementById').and.returnValue(mockItem);

                component.createNewGrid(mockGridTest);

                jasmine.clock().tick(1);

                expect(dragDropServiceSpy.setDraggable).toHaveBeenCalledWith(mockItem, false);
                expect(dragDropServiceSpy.decrementItemCounter).toHaveBeenCalled();
            });

            it('should not decrement item counter for items without numbers', () => {
                const mockGridTest: BoardCell[][] = [
                    [
                        {
                            tile: TileTypes.DEFAULT,
                            item: { name: 'item-a', description: '' },
                        },
                    ],
                ];
                const mockItem = document.createElement('div');
                mockItem.id = 'item-a';

                spyOn(document, 'getElementById').and.returnValue(mockItem);

                component.createNewGrid(mockGridTest);

                jasmine.clock().tick(1);

                expect(dragDropServiceSpy.setDraggable).toHaveBeenCalledWith(mockItem, false);
                expect(dragDropServiceSpy.decrementItemCounter).not.toHaveBeenCalled();
            });
        });
    });

    describe('onMouseDown', () => {
        let mockEvent: MouseEvent;
        const mockTarget = document.createElement('div');
        mockTarget.className = 'center-content';

        beforeEach(() => {
            component.grid = [
                [{ tile: TileTypes.DEFAULT, item: { name: 'item-7', description: 'desc' } }],
                [{ tile: TileTypes.DEFAULT, item: { name: 'item-1', description: '' } }],
            ];
            component.clickedObject = TileTypes.WATER;
            spyOn(component, 'updateTile');
        });

        it('should set isDragging and isDeleting to true on right-click', () => {
            mockEvent = new MouseEvent('mousedown', { button: 2 });
            Object.defineProperty(mockEvent, 'target', { value: mockTarget, enumerable: true });
            spyOn(mockEvent, 'preventDefault');
            component.onMouseDown(mockEvent);
            expect(component.isDragging).toBeTrue();
            expect(component.isDeleting).toBeTrue();
            expect(mockEvent.preventDefault).toHaveBeenCalled();
        });

        it('should handle existing item', () => {
            mockEvent = new MouseEvent('mousedown', { button: 0 });
            Object.defineProperty(mockEvent, 'target', { value: mockTarget, enumerable: true });
            spyOn(mockEvent, 'preventDefault');
            const mockExistingItem = document.createElement('div');
            spyOn(document, 'getElementById').and.returnValue(mockExistingItem);

            component.isDragging = false;
            component.isDeleting = false;
            component.clickedObject = TileTypes.WATER;

            component.onMouseDown(mockEvent, 0, 0);
            expect(component.updateTile).toHaveBeenCalledWith(0, 0);
        });

        it('should update tile when no existing item', () => {
            mockEvent = new MouseEvent('mousedown', { button: 0 });
            Object.defineProperty(mockEvent, 'target', { value: mockTarget, enumerable: true });
            spyOn(mockEvent, 'preventDefault');
            spyOn(document, 'getElementById').and.returnValue(null);

            component.onMouseDown(mockEvent, 1, 0);

            expect(component.updateTile).toHaveBeenCalledWith(1, 0);
            expect(mockEvent.preventDefault).toHaveBeenCalled();
        });

        it('should do nothing on middle mouse button click or when clickedObject is DEFAULT', () => {
            mockEvent = new MouseEvent('mousedown', { button: 3 });
            Object.defineProperty(mockEvent, 'target', { value: mockTarget, enumerable: true });
            spyOn(mockEvent, 'preventDefault');
            component.onMouseDown(mockEvent);
            expect(mockEvent.preventDefault).not.toHaveBeenCalled();

            mockEvent = new MouseEvent('mousedown', { button: 0 });
            Object.defineProperty(mockEvent, 'target', { value: mockTarget, enumerable: true });
            spyOn(mockEvent, 'preventDefault');
            component.clickedObject = TileTypes.DEFAULT;
            component.onMouseDown(mockEvent);
            expect(component.isDragging).toBeFalse();
            expect(component.isDeleting).toBeFalse();
        });
    });

    it('should initialize game without board from objectGrid', () => {
        const mockObjectGrid = {
            gridSize: '10',
            gameMode: 'Classic',
        };
        (sessionStorage.getItem as jasmine.Spy).and.returnValue(JSON.stringify(mockObjectGrid));
        spyOn(component, 'createNewGrid').and.callThrough();
        component.ngOnInit();
        expect(component.selectedGridSize).toBe(GameSizes.SMALL);
        expect(component.game).toBeDefined();
        expect(component.game.grid.length).toBe(GameSizes.SMALL);
        expect(component.game.gameMode).toBe('Classic');
        expect(component.createNewGrid).toHaveBeenCalled();
    });
    it('should delete the item', () => {
        component.grid[0][0].item.name = 'tile-item-1';
        component.isMoving = false;
        component.isDeleting = true;
        const mockItem = document.createElement('div');
        mockItem.id = 'item-1';
        spyOn(document, 'getElementById').and.returnValue(mockItem);
        component.updateItem(0, 0);
        expect(component.grid[0][0].item.name).toBe('');
    });

    describe('saveGrid', () => {
        it('should save grid and emit visibility change when valid', async () => {
            spyOn(GridVerifier, 'validateGameMapFromFrontend').and.returnValue('');

            spyOn(component, 'createNewGrid').and.returnValue([]);
            spyOn(component, 'takeScreenshot').and.resolveTo();
            spyOn(component.visibilityChange, 'emit');

            await component.saveGrid();

            expect(component.createNewGrid).toHaveBeenCalledWith(component.grid);
            expect(component.objectGrid.board).toBe(component.grid);
            expect(component.takeScreenshot).toHaveBeenCalled();
            expect(component.visibilityChange.emit).toHaveBeenCalledWith(true);
        });

        it('should show error and not save when grid is invalid', async () => {
            const errorMessage = 'Invalid grid';
            spyOn(GridVerifier, 'validateGameMapFromFrontend').and.returnValue(errorMessage);
            spyOn(component, 'showError');

            await component.saveGrid();

            expect(component.showError).toHaveBeenCalledWith(errorMessage);
        });
    });
});
