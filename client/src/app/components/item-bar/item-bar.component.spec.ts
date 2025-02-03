import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemBarComponent } from './item-bar.component';
import { DragDropService } from '@app/services/drag-drop.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BehaviorSubject } from 'rxjs';
import { GameSizes, GRID_SIZE_ITEMS, ItemCounts } from '@common/constants';

describe('ItemBarComponent', () => {
    let component: ItemBarComponent;
    let fixture: ComponentFixture<ItemBarComponent>;
    let dragDropServiceSpy: jasmine.SpyObj<DragDropService>;

    beforeEach(async () => {
        const spy = jasmine.createSpyObj('DragDropService', [
            'onDragEnd',
            'onDragStart',
            'setIsDragging',
            'setDraggable',
            'incrementItemCounter',
            'observeItemCounter',
        ]);
        const number = GRID_SIZE_ITEMS.get(`${GameSizes.SMALL}`);
        if (number) {
            spy.observeItemCounter.and.returnValue(new BehaviorSubject<number>(number));
        }

        await TestBed.configureTestingModule({
            imports: [ItemBarComponent, MatTooltipModule],
            providers: [{ provide: DragDropService, useValue: spy }],
        }).compileComponents();

        dragDropServiceSpy = TestBed.inject(DragDropService) as jasmine.SpyObj<DragDropService>;
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ItemBarComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize mapSize and mode from sessionStorage', () => {
        const mockGame = { gridSize: '15', gameMode: 'CTF' };
        spyOn(sessionStorage, 'getItem').and.returnValue(JSON.stringify(mockGame));
        component.ngOnInit();
        expect(component.mapSize).toBe(GameSizes.MED);
        expect(component.mode).toBe('CTF');
    });

    it('should filter items by map size for starting points', () => {
        component.mapSize = GameSizes.SMALL;
        const items = [
            [{ id: 'item-StartingPoint-blue', image: '', tooltip: '' }],
            [{ id: 'item-StartingPoint-red', image: '', tooltip: '' }],
            [{ id: 'item-StartingPoint-green', image: '', tooltip: '' }],
        ];
        const filteredItems = component.filterItemsByMapSize(items);
        expect(filteredItems.length).toBe(Math.ceil(ItemCounts.SMALL_ITEM / 2));
    });

    it('should not filter non-starting point items', () => {
        const items = [[{ id: 'item-1', image: '', tooltip: '' }], [{ id: 'item-2', image: '', tooltip: '' }]];
        const filteredItems = component.filterItemsByMapSize(items);
        expect(filteredItems).toEqual(items);
    });

    it('should filter sections by mode', () => {
        component.mode = 'Classic';
        const sections = [
            { label: 'Attributs', items: [] },
            { label: 'Drapeau', items: [] },
            { label: 'Positions de Départ', items: [] },
        ];
        const filteredSections = component.filterSectionsByMode(sections);
        expect(filteredSections.length).toBe(2);
        expect(filteredSections.find((s) => s.label === 'Drapeau')).toBeUndefined();
    });

    it('should call dragDropService.onDragStart on drag start', () => {
        const event = new DragEvent('dragstart');
        component.onDragStart(event, 'item-1', 'Item 1 Description');
        expect(dragDropServiceSpy.onDragStart).toHaveBeenCalledWith(event, 'item-1', 'Item 1 Description');
    });

    it('should call dragDropService.onDragEnd on drag end', () => {
        const event = new DragEvent('dragend');
        component.onDragEnd(event);
        expect(dragDropServiceSpy.onDragEnd).toHaveBeenCalledWith(event);
    });

    it('should handle drop event', () => {
        const event = new DragEvent('drop');
        const mockDataTransfer = { getData: jasmine.createSpy().and.returnValue('tile-1,Item Description') };
        Object.defineProperty(event, 'dataTransfer', { value: mockDataTransfer });
        const mockTarget = document.createElement('div');
        Object.defineProperty(event, 'target', { value: mockTarget });

        spyOn(document, 'getElementById').and.returnValue(mockTarget);

        component.onDrop(event);

        expect(dragDropServiceSpy.setIsDragging).toHaveBeenCalledWith(false);
        expect(dragDropServiceSpy.setDraggable).toHaveBeenCalledWith(mockTarget, true);
        expect(dragDropServiceSpy.incrementItemCounter).toHaveBeenCalled();
    });

    it('should prevent default on allowDrop', () => {
        const event = new DragEvent('dragover');
        spyOn(event, 'preventDefault');
        component.allowDrop(event);
        expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should return correct item count string', () => {
        expect(component.getItemLeft()).toBe('Items restants à placer: 2');
    });

    it('should update item styles when item count changes', () => {
        spyOn(document, 'getElementById').and.returnValue(document.createElement('div'));
        (dragDropServiceSpy.observeItemCounter as jasmine.Spy).and.returnValue(new BehaviorSubject<number>(0));
        component.ngOnInit();
        expect(dragDropServiceSpy.setDraggable).toHaveBeenCalled();
    });

    it('should filter items by map size for GameSizes.MED', () => {
        component.mapSize = GameSizes.MED;
        const items = [
            [{ id: 'item-StartingPoint-blue', image: '', tooltip: '' }],
            [{ id: 'item-StartingPoint-red', image: '', tooltip: '' }],
            [{ id: 'item-StartingPoint-green', image: '', tooltip: '' }],
            [{ id: 'item-StartingPoint-yellow', image: '', tooltip: '' }],
        ];
        const filteredItems = component.filterItemsByMapSize(items);
        expect(filteredItems.length).toBe(Math.ceil(ItemCounts.MED_ITEM / 2));
    });

    it('should filter items by map size for GameSizes.BIG', () => {
        component.mapSize = GameSizes.BIG;
        const items = [
            [{ id: 'item-StartingPoint-blue', image: '', tooltip: '' }],
            [{ id: 'item-StartingPoint-red', image: '', tooltip: '' }],
            [{ id: 'item-StartingPoint-green', image: '', tooltip: '' }],
            [{ id: 'item-StartingPoint-yellow', image: '', tooltip: '' }],
            [{ id: 'item-StartingPoint-purple', image: '', tooltip: '' }],
            [{ id: 'item-StartingPoint-orange', image: '', tooltip: '' }],
        ];
        const filteredItems = component.filterItemsByMapSize(items);
        expect(filteredItems.length).toBe(Math.ceil(ItemCounts.BIG_ITEM / 2));
    });

    it('should handle item count of zero', () => {
        (dragDropServiceSpy.observeItemCounter as jasmine.Spy).and.returnValue(new BehaviorSubject<number>(0));
        spyOn(document, 'getElementById').and.returnValue(document.createElement('div'));
        component.ngOnInit();
        expect(component.getItemLeft()).toBe('Items restants à placer: 0');
    });
});
