import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameGridComponent } from './game-grid.component';
import { DragDropService } from '@app/services/drag-drop.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TileTypes, GameSizes, NON_TERRAIN_TILES } from '@common/constants';
import { GridGame } from '@app/classes/grid';
import { Grid, GridTile } from '@app/interfaces/gridTile';
import { GridVerifier } from '@app/classes/gridVerifier';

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
        board: [[{ tile: { name: TileTypes.DEFAULT }, item: { name: '', description: '' } }]],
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
            component.clickedObject = TileTypes.WATER;
            component.grid = [[{ tile: { name: TileTypes.DEFAULT }, item: { name: '', description: '' } }]];
            component.onMouseDown(event, 0, 0);
            expect(component.grid[0][0].tile.name).toBe(TileTypes.WATER);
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
            component.grid = [[{ tile: { name: TileTypes.WATER }, item: { name: 'item-1', description: 'desc' } }]];
            component.resetGrid();
            expect(component.grid[0][0].tile.name).toBe(TileTypes.DEFAULT);
            expect(component.grid[0][0].item.name).toBe('');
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
                const mockGridTest: GridTile[][] = [[{ tile: { name: 'default' }, item: { name: 'item-1', description: '' } }]];
                const mockItem = document.createElement('div');
                mockItem.id = 'item-1';

                spyOn(document, 'getElementById').and.returnValue(mockItem);

                component.createNewGrid(mockGridTest);

                jasmine.clock().tick(1);

                expect(dragDropServiceSpy.setDraggable).toHaveBeenCalledWith(mockItem, false);
                expect(dragDropServiceSpy.decrementItemCounter).toHaveBeenCalled();
            });

            it('should not decrement item counter for items without numbers', () => {
                const mockGridTest: GridTile[][] = [[{ tile: { name: 'default' }, item: { name: 'item-a', description: '' } }]];
                const mockItem = document.createElement('div');
                mockItem.id = 'item-a';

                spyOn(document, 'getElementById').and.returnValue(mockItem);

                component.createNewGrid(mockGridTest);

                jasmine.clock().tick(1); // This triggers the setTimeout callback

                expect(dragDropServiceSpy.setDraggable).toHaveBeenCalledWith(mockItem, false);
                expect(dragDropServiceSpy.decrementItemCounter).not.toHaveBeenCalled();
            });
        });
    });

    describe('Drag and drop operations', () => {
        it('should update tile on mouse move when dragging', () => {
            component.isDragging = true;
            component.grid = [[{ tile: { name: 'default' }, item: { name: 'item-1', description: 'item-1' } }]];
            const updateTileSpy = spyOn(component, 'updateTile');
            const mockEvent = new MouseEvent('mousemove', { cancelable: true });
            Object.defineProperty(mockEvent, 'target', {
                value: {
                    parentElement: {
                        classList: { contains: (className: string) => className === 'tile' },
                        getAttribute: (attr: string) => (attr === 'data-row' ? '0' : '0'),
                    },
                },
            });
            spyOn(document, 'getElementById').and.returnValue(document.createElement('div'));

            component.onMouseMove(mockEvent);

            expect(component.isMoving).toBeTrue();
            expect(updateTileSpy).toHaveBeenCalledWith(0, 0);
            expect(mockEvent.defaultPrevented).toBeTrue();
        });

        it('should call dragDropService.onDragEnd when drag ends', () => {
            const mockDragEvent = new DragEvent('dragend');
            component.onDragEnd(mockDragEvent);
            expect(dragDropServiceSpy.onDragEnd).toHaveBeenCalledWith(mockDragEvent);
        });

        it('should update state and prevent default on mouse up', () => {
            const mockEvent = new MouseEvent('mouseup');
            spyOn(mockEvent, 'preventDefault');
            component.isDragging = true;
            component.isMoving = true;

            component.onMouseUp(mockEvent);

            expect(mockEvent.preventDefault).toHaveBeenCalled();
            expect(component.isDragging).toBeFalse();
            expect(component.isMoving).toBeFalse();
        });

        it('should prevent default on context menu', () => {
            const mockEvent = new MouseEvent('contextmenu');
            spyOn(mockEvent, 'preventDefault');
            component.onContextMenu(mockEvent);
            expect(mockEvent.preventDefault).toHaveBeenCalled();
        });

        it('should update grid on item drop', () => {
            const mockEvent = createMockDragEvent('item-1,Item Description');
            setupGridForDrop(component);

            component.onDrop(mockEvent);

            expect(component.grid[1][1].item.name).toBe('item-1');
            expect(component.grid[1][1].item.description).toBe('Item Description');
            expect(component.grid[0][0].item.name).toBe('');
            expect(component.grid[0][0].item.description).toBe('');
        });

        describe('allowDrop', () => {
            let mockEvent: DragEvent;

            beforeEach(() => {
                mockEvent = new DragEvent('dragover', { cancelable: true });
            });

            it('should allow drop on a regular tile', () => {
                const regularTile = document.createElement('div');
                regularTile.id = 'regular-tile';
                Object.defineProperty(mockEvent, 'target', { value: regularTile });
                spyOn(mockEvent, 'preventDefault');

                component.allowDrop(mockEvent);

                expect(mockEvent.preventDefault).toHaveBeenCalled();
            });

            it('should prevent drop on a non-terrain tile', () => {
                const nonTerrainTile = document.createElement('div');
                nonTerrainTile.id = NON_TERRAIN_TILES[0];
                Object.defineProperty(mockEvent, 'target', { value: nonTerrainTile });
                spyOn(mockEvent, 'preventDefault');

                component.allowDrop(mockEvent);

                expect(mockEvent.preventDefault).not.toHaveBeenCalled();
            });

            it('should prevent drop on a tile that already has an item', () => {
                const tileWithItem = document.createElement('div');
                const parentTile = document.createElement('div');
                parentTile.appendChild(tileWithItem);
                parentTile.appendChild(document.createElement('div'));
                Object.defineProperty(mockEvent, 'target', { value: tileWithItem });
                spyOn(mockEvent, 'preventDefault');

                component.allowDrop(mockEvent);

                expect(mockEvent.preventDefault).not.toHaveBeenCalled();
            });
        });

        it('should call DragDropService and set dragged item coordinates on drag start', () => {
            const mockDragEvent = new DragEvent('dragstart');
            component.onDragStart(mockDragEvent, 1, 2, 'item-1', 'Test Description');
            expect(dragDropServiceSpy.onDragStart).toHaveBeenCalledWith(mockDragEvent, 'item-1', 'Test Description');
            expect(component.draggedItemCoords).toEqual([1, 2]);
        });
    });

    describe('onMouseDown', () => {
        let mockEvent: MouseEvent;

        beforeEach(() => {
            component.grid = [
                [{ tile: { name: TileTypes.DEFAULT }, item: { name: 'item-1', description: 'desc' } }],
                [{ tile: { name: TileTypes.DEFAULT }, item: { name: '', description: '' } }],
            ];
            component.clickedObject = TileTypes.WATER;
            spyOn(component, 'updateTile');
        });

        it('should set isDragging and isDeleting to true on right-click', () => {
            mockEvent = new MouseEvent('mousedown', { button: 2 });
            spyOn(mockEvent, 'preventDefault');
            component.onMouseDown(mockEvent);
            expect(component.isDragging).toBeTrue();
            expect(component.isDeleting).toBeTrue();
            expect(mockEvent.preventDefault).toHaveBeenCalled();
        });

        it('should handle existing item', () => {
            mockEvent = new MouseEvent('mousedown', { button: 0 });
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
            spyOn(mockEvent, 'preventDefault');
            spyOn(document, 'getElementById').and.returnValue(null);

            component.onMouseDown(mockEvent, 1, 0);

            expect(component.updateTile).toHaveBeenCalledWith(1, 0);
            expect(mockEvent.preventDefault).toHaveBeenCalled();
        });

        it('should do nothing on middle mouse button click or when clickedObject is DEFAULT', () => {
            mockEvent = new MouseEvent('mousedown', { button: 3 });
            spyOn(mockEvent, 'preventDefault');
            component.onMouseDown(mockEvent);
            expect(mockEvent.preventDefault).not.toHaveBeenCalled();

            mockEvent = new MouseEvent('mousedown', { button: 0 });
            spyOn(mockEvent, 'preventDefault');
            component.clickedObject = TileTypes.DEFAULT;
            component.onMouseDown(mockEvent);
            expect(component.isDragging).toBeFalse();
            expect(component.isDeleting).toBeFalse();
            expect(mockEvent.preventDefault).not.toHaveBeenCalled();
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
    it('should return without doing anything', () => {
        component.grid[0][0].item.name = 'tile-item-1';
        component.isMoving = false;
        component.isDeleting = false;

        const mockItem = document.createElement('div');
        mockItem.id = 'item-1';
        spyOn(document, 'getElementById').and.returnValue(mockItem);

        component.updateItem(0, 0);

        expect(component.grid[0][0].item.name).toBe('tile-item-1');
    });
    it('should call toggle door', () => {
        component.isDeleting = false;
        component.isMoving = false;
        component.clickedObject = TileTypes.DOOR;
        spyOn(component, 'toggleDoor');
        component.updateTile(0, 0);
        expect(component.toggleDoor).toHaveBeenCalled();
    });
    it('should change Opened door to closed door', () => {
        spyOn(component, 'toggleDoor').and.callThrough();
        expect(component.toggleDoor(TileTypes.OPENED_DOOR)).toBe(TileTypes.DOOR);
    });
    it('should return the same cell', () => {
        spyOn(component, 'toggleDoor').and.callThrough();
        expect(component.toggleDoor(TileTypes.WALL)).toBe(TileTypes.WALL);
    });
    describe('getImage', () => {
        it('should return the correct image for a given tile content', () => {
            spyOn(component, 'getTileContent').and.returnValue(TileTypes.WATER);
            expect(component.getImage(0, 0)).toBe('./assets/images/WaterTile.png');
            expect(component.getTileContent).toHaveBeenCalledWith(0, 0);
        });
    });
    describe('getItemImage', () => {
        it('should return correct image paths for different item types', () => {
            const testCases = [
                { input: 'item-test', expected: './assets/circles/test.png' },
                { input: 'tile-example', expected: './assets/circles/example.png' },
                { input: 'StartingPoint-start', expected: './assets/circles/start.png' },
                { input: 'item-123', expected: './assets/circles/randomIcon.png' },
                { input: 'normalItem', expected: './assets/circles/normalItem.png' },
            ];

            testCases.forEach(({ input, expected }) => {
                component.grid[0][0].item.name = input;
                expect(component.getItemImage(0, 0)).toBe(expected);
            });
        });
    });
    it('should return the tile content for a given row and column index', () => {
        component.grid[0][0].tile.name = 'testTile';
        expect(component.getTileContent(0, 0)).toBe('testTile');
    });
    it('should return the item description for a given row and column index', () => {
        component.grid[0][0].item.description = 'testDescription';
        expect(component.getItemDescription(0, 0)).toBe('testDescription');
    });
    it('should return the size of a tile', () => {
        const expectedSize = 'calc(70vmin / 10)';
        const resultSize = component.getTileSize();
        expect(resultSize).toBe(expectedSize);
    });
    it('should return a string ID for a given row and column index', () => {
        component.grid[0][0].item.name = 'test';
        expect(component.getId(0, 0)).toBe('tile-test');
    });
    describe('saveGrid', () => {
        beforeEach(() => {
            spyOn(component, 'createNewGrid').and.returnValue([]);
            spyOn(component, 'takeScreenshot').and.resolveTo();
            spyOn(component.visibilityChange, 'emit');
        });

        it('should save grid and emit visibility change when valid', async () => {
            spyOn(GridVerifier, 'validateGameMapFromFrontend').and.returnValue('');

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
            expect(component.takeScreenshot).not.toHaveBeenCalled();
            expect(component.visibilityChange.emit).not.toHaveBeenCalled();
        });
    });
});

function createMockDragEvent(data: string): DragEvent {
    const mockEvent = new DragEvent('drop');
    const mockDataTransfer = { getData: jasmine.createSpy('getData').and.returnValue(data) };
    Object.defineProperty(mockEvent, 'dataTransfer', { value: mockDataTransfer });
    Object.defineProperty(mockEvent, 'target', {
        value: {
            parentElement: {
                classList: { contains: (className: string) => className === 'tile' },
                getAttribute: (attr: string) => (attr === 'data-row' ? '1' : '1'),
            },
        },
    });
    return mockEvent;
}

function setupGridForDrop(component: GameGridComponent) {
    component.grid = [
        [
            { tile: { name: 'default' }, item: { name: '', description: '' } },
            { tile: { name: 'default' }, item: { name: '', description: '' } },
        ],
        [
            { tile: { name: 'default' }, item: { name: '', description: '' } },
            { tile: { name: 'default' }, item: { name: '', description: '' } },
        ],
    ];
    component.draggedItemCoords = [0, 0];
    component['dragDropService'] = jasmine.createSpyObj('DragDropService', ['setIsDragging']);
}
