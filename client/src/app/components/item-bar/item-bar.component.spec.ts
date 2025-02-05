import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ItemBarComponent } from './item-bar.component';
import { DragDropService } from '@app/services/drag-drop.service';
import { ItemService } from '@app/services/item.service';
import { BehaviorSubject } from 'rxjs';
import { GameSizes } from '@common/constants';
import { Section, Item } from '@app/interfaces/items';

describe('ItemBarComponent', () => {
    let component: ItemBarComponent;
    let fixture: ComponentFixture<ItemBarComponent>;
    let dragDropServiceSpy: jasmine.SpyObj<DragDropService>;
    let itemServiceSpy: jasmine.SpyObj<ItemService>;
    let itemCountSubject: BehaviorSubject<number>;

    beforeEach(async () => {
        itemCountSubject = new BehaviorSubject<number>(0);

        const dragDropSpy = jasmine.createSpyObj('DragDropService', [
            'observeItemCounter',
            'onDragEnd',
            'onDragStart',
            'setDraggable',
            'setIsDragging',
            'incrementItemCounter',
        ]);
        const itemSpy = jasmine.createSpyObj('ItemService', [
            'updateItemStyles',
            'setSize',
            'setMode',
            'filterSectionsByMode',
            'filterItemsByMapSize',
        ]);

        dragDropSpy.observeItemCounter.and.returnValue(itemCountSubject.asObservable());

        await TestBed.configureTestingModule({
            imports: [ItemBarComponent],
            providers: [
                { provide: DragDropService, useValue: dragDropSpy },
                { provide: ItemService, useValue: itemSpy },
            ],
        }).compileComponents();

        dragDropServiceSpy = TestBed.inject(DragDropService) as jasmine.SpyObj<DragDropService>;
        itemServiceSpy = TestBed.inject(ItemService) as jasmine.SpyObj<ItemService>;
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ItemBarComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should handle item counter changes correctly', fakeAsync(() => {
        spyOn(document, 'getElementById').and.returnValue(document.createElement('div'));

        fixture.detectChanges();

        itemCountSubject.next(0);
        tick();
        expect(itemServiceSpy.updateItemStyles).toHaveBeenCalledWith(true);
        expect(dragDropServiceSpy.setDraggable).not.toHaveBeenCalled();

        itemServiceSpy.updateItemStyles.calls.reset();
        dragDropServiceSpy.setDraggable.calls.reset();

        itemCountSubject.next(1);
        tick();
        expect(itemServiceSpy.updateItemStyles).toHaveBeenCalledWith(false);
        expect(dragDropServiceSpy.setDraggable).toHaveBeenCalledWith(jasmine.any(HTMLElement), true);
    }));

    it('should call dragDropService.onDragEnd on dragend event', () => {
        const event = new DragEvent('dragend');
        component.onDragEnd(event);
        expect(dragDropServiceSpy.onDragEnd).toHaveBeenCalledWith(event);
    });

    it('should initialize from sessionStorage', () => {
        const mockGame = { gridSize: '10', gameMode: 'Classic' };
        spyOn(sessionStorage, 'getItem').and.returnValue(JSON.stringify(mockGame));
        component.ngOnInit();
        expect(itemServiceSpy.setSize).toHaveBeenCalledWith(GameSizes.SMALL);
        expect(itemServiceSpy.setMode).toHaveBeenCalledWith('Classic');
    });

    it('should call dragDropService.onDragStart on dragstart', () => {
        const event = new DragEvent('dragstart');
        component.onDragStart(event, 'item', 'description');
        expect(dragDropServiceSpy.onDragStart).toHaveBeenCalledWith(event, 'item', 'description');
    });

    it('should handle drop event correctly', () => {
        const event = {
            target: document.createElement('div'),
            dataTransfer: {
                getData: jasmine.createSpy().and.returnValue('tile-1'),
            },
        } as unknown as DragEvent;
        spyOn(document, 'getElementById').and.returnValue(document.createElement('div'));
        component.onDrop(event);
        expect(dragDropServiceSpy.setIsDragging).toHaveBeenCalledWith(false);
        expect(dragDropServiceSpy.setDraggable).toHaveBeenCalled();
        expect(dragDropServiceSpy.incrementItemCounter).toHaveBeenCalled();
    });

    it('should prevent default on allowDrop', () => {
        const event = { preventDefault: jasmine.createSpy() } as unknown as DragEvent;
        component.allowDrop(event);
        expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should call itemService.filterSectionsByMode', () => {
        const sections: Section[] = [];
        component.filterSectionsByMode(sections);
        expect(itemServiceSpy.filterSectionsByMode).toHaveBeenCalledWith(sections);
    });

    it('should call itemService.filterItemsByMapSize', () => {
        const items: Item[][] = [];
        component.filterItemsByMapSize(items);
        expect(itemServiceSpy.filterItemsByMapSize).toHaveBeenCalledWith(items);
    });
});
