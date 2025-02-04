import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameGridComponent } from './game-grid.component';
import { DragDropService } from '@app/services/drag-drop.service';
import { TileTypes, GameSizes, NON_TERRAIN_TILES, BoardCell } from '@common/constants';
import { GridGame } from '@app/classes/grid';

describe('GameGridComponent', () => {
    let component: GameGridComponent;
    let fixture: ComponentFixture<GameGridComponent>;
    let dragDropServiceSpy: jasmine.SpyObj<DragDropService>;

    beforeEach(async () => {
        dragDropServiceSpy = jasmine.createSpyObj('DragDropService', [
            'setItemCounter',
            'setDraggable',
            'decrementItemCounter',
            'onDragEnd',
            'setIsDragging',
            'onDragStart',
            'giveItemId',
        ]);

        await TestBed.configureTestingModule({
            imports: [GameGridComponent],
            providers: [{ provide: DragDropService, useValue: dragDropServiceSpy }],
        }).compileComponents();

        fixture = TestBed.createComponent(GameGridComponent);
        component = fixture.componentInstance;
        component.game = new GridGame(GameSizes.SMALL, 'Classic');
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should return without doing anything', () => {
        component.grid[0][0].item.name = 'item-7';
        component.isMoving = false;
        component.isDeleting = false;

        const mockItem = document.createElement('div');
        mockItem.id = 'item-7';
        spyOn(document, 'getElementById').and.returnValue(mockItem);

        component.updateItem(0, 0);

        expect(component.grid[0][0].item.name).toBe('item-7');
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
        component.grid[0][0].tile = TileTypes.DEFAULT;
        expect(component.getTileContent(0, 0)).toBe(TileTypes.DEFAULT);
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

    it('should prevent default on context menu', () => {
        const mockEvent = new MouseEvent('contextmenu');
        spyOn(mockEvent, 'preventDefault');
        component.onContextMenu(mockEvent);
        expect(mockEvent.preventDefault).toHaveBeenCalled();
    });

    describe('Drag and drop operations', () => {
        it('should update tile on mouse move when dragging', () => {
            component.isDragging = true;
            component.grid = [[{ tile: TileTypes.DEFAULT, item: { name: 'item-1', description: 'item-1' } }]];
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

        it('should reset the state on mouse up and delete if not moving and right click', () => {
            const mockEvent = new MouseEvent('mouseup', { button: 2 });
            spyOn(mockEvent, 'preventDefault');
            component.isDragging = true;
            component.isMoving = false;
            component.isDeleting = true;

            component.onMouseUp(mockEvent, 0, 0);

            expect(mockEvent.preventDefault).toHaveBeenCalled();
            expect(component.isDragging).toBeFalse();
            expect(component.isMoving).toBeFalse();
        });

        it('should update grid on item drop', () => {
            const mockEvent = createMockDragEvent('item-1,Item Description');
            dragDropServiceSpy.giveItemId.and.returnValue('item-1');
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
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
        ],
    ];
    component.draggedItemCoords = [0, 0];
    component['dragDropService'] = jasmine.createSpyObj('DragDropService', ['setIsDragging', 'giveItemId']);
    const mockDragDropService = jasmine.createSpyObj('DragDropService', ['setIsDragging', 'giveItemId']);
    mockDragDropService.giveItemId.and.callFake((id: string, grid: BoardCell[][]) => {
        if (id === 'item-7') {
            const items: string[] = [];
            for (const row of grid) {
                for (const tile of row) {
                    if (tile.item.name.includes(id)) {
                        items.push(tile.item.name);
                    }
                }
            }
            let suffix = 'A';
            while (items.includes(id + suffix)) {
                suffix = String.fromCharCode(suffix.charCodeAt(0) + 1);
                if (suffix > 'Z') {
                    suffix = 'A' + (parseInt(suffix.slice(1) || '0', 10) + 1);
                }
            }
            return id + suffix;
        } else return id;
    });
    component['dragDropService'] = mockDragDropService;
}
