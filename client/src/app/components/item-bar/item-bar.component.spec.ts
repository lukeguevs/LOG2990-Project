import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemBarComponent } from './item-bar.component';
import { DragDropService } from '@app/services/drag-drop.service';
import { MatTooltipModule } from '@angular/material/tooltip';

describe('ItemBarComponent', () => {
    let component: ItemBarComponent;
    let fixture: ComponentFixture<ItemBarComponent>;
    let dragDropServiceSpy: jasmine.SpyObj<DragDropService>;

    beforeEach(async () => {
        dragDropServiceSpy = jasmine.createSpyObj('DragDropService', ['onDragEnd', 'onDragStart', 'setIsDragging']);

        await TestBed.configureTestingModule({
            imports: [ItemBarComponent, MatTooltipModule],
            providers: [{ provide: DragDropService, useValue: dragDropServiceSpy }],
        }).compileComponents();

        fixture = TestBed.createComponent(ItemBarComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize groupedItems correctly', () => {
        expect(component.groupedItems.length).toBe(4);
        expect(component.groupedItems[0].label).toBe('Items Attribut');
        expect(component.groupedItems[0].items.length).toBe(2);
        expect(component.groupedItems[3].label).toBe('Drapeau');
        expect(component.groupedItems[3].items.length).toBe(1);
    });

    it('should call dragDropService.onDragEnd when onDragEnd is called', () => {
        const mockEvent = new DragEvent('dragend');
        component.onDragEnd(mockEvent);
        expect(dragDropServiceSpy.onDragEnd).toHaveBeenCalledWith(mockEvent);
    });

    it('should call dragDropService.onDragStart when onDragStart is called', () => {
        const mockEvent = new DragEvent('dragstart');
        component.onDragStart(mockEvent, 'item-1');
        expect(dragDropServiceSpy.onDragStart).toHaveBeenCalledWith(mockEvent, 'item-1');
    });

    it('should handle onDrop correctly', () => {
        const mockEvent = new DragEvent('drop');
        const mockTarget = document.createElement('div');
        Object.defineProperty(mockEvent, 'target', { value: mockTarget });
        Object.defineProperty(mockEvent, 'dataTransfer', {
            value: { getData: jasmine.createSpy().and.returnValue('item-1') },
        });

        const mockItem = document.createElement('div');
        mockItem.id = 'item-1';
        document.body.appendChild(mockItem);

        spyOn(document, 'getElementById').and.returnValue(mockItem);

        component.onDrop(mockEvent);

        expect(dragDropServiceSpy.setIsDragging).toHaveBeenCalledWith(false);
        expect(mockTarget.style.opacity).toBe('1');
        expect(mockTarget.draggable).toBeTrue();
        expect(mockTarget.style.cursor).toBe('grab');
        expect(document.getElementById('item-1')).toBeNull();
    });

    it('should prevent default on allowDrop', () => {
        const mockEvent = new DragEvent('dragover');
        const preventDefaultSpy = spyOn(mockEvent, 'preventDefault');
        component.allowDrop(mockEvent);
        expect(preventDefaultSpy).toHaveBeenCalled();
    });
});
