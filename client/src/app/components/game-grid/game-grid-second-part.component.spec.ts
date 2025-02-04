import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GridGame } from '@app/classes/grid';
import { DragDropService } from '@app/services/drag-drop.service';
import { GameSizes, TileTypes } from '@common/constants';
import { GameGridComponent } from './game-grid.component';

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
});
