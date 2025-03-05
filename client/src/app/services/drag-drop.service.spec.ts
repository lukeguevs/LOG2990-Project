import { TestBed } from '@angular/core/testing';
import { DragDropService } from './drag-drop.service';
import { ItemCounts, GameSizes, TileTypes } from '@common/constants';
import { BoardCell } from '@common/interfaces';
import { ItemId } from '@app/interfaces/items';

describe('DragDropService', () => {
    let service: DragDropService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(DragDropService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should initialize isDragging as false', () => {
        expect(service.getIsDragging()).toBeFalse();
    });

    it('should set isDragging', () => {
        service.setIsDragging(true);
        expect(service.getIsDragging()).toBeTrue();
    });

    it('should set item counter', () => {
        service.setItemCounter(GameSizes.SMALL);
        expect(service.observeItemCounter().getValue()).toBe(ItemCounts.SMALL_ITEM);
        service.setItemCounter(GameSizes.MEDIUM);
        expect(service.observeItemCounter().getValue()).toBe(ItemCounts.MED_ITEM);
        service.setItemCounter(GameSizes.BIG);
        expect(service.observeItemCounter().getValue()).toBe(ItemCounts.BIG_ITEM);
        service.setItemCounter(0);
        expect(service.observeItemCounter().getValue()).toBe(ItemCounts.MED_ITEM);
    });

    it('should set isDragging', () => {
        service.setIsDragging(false);
        expect(service.getIsDragging()).toBeFalse();
        service.setIsDragging(true);
        expect(service.getIsDragging()).toBeTrue();
    });

    it('should increment startCounter', () => {
        service.setItemCounter(GameSizes.BIG);
        service.incrementStartCounter();
        expect(service.observeStartCounter().getValue()).toEqual(ItemCounts.BIG_ITEM + 1);
        service.setItemCounter(GameSizes.MEDIUM);
        service.incrementStartCounter();
        expect(service.observeStartCounter().getValue()).toEqual(ItemCounts.MED_ITEM + 1);
        service.setItemCounter(GameSizes.SMALL);
        service.incrementStartCounter();
        expect(service.observeStartCounter().getValue()).toEqual(ItemCounts.SMALL_ITEM + 1);
    });

    it('should decrement startCounter', () => {
        service.setItemCounter(GameSizes.BIG);
        service.decrementStartCounter();
        expect(service.observeStartCounter().getValue()).toEqual(ItemCounts.BIG_ITEM - 1);
        service.setItemCounter(GameSizes.MEDIUM);
        service.decrementStartCounter();
        expect(service.observeStartCounter().getValue()).toEqual(ItemCounts.MED_ITEM - 1);
        service.setItemCounter(GameSizes.SMALL);
        service.decrementStartCounter();
        expect(service.observeStartCounter().getValue()).toEqual(ItemCounts.SMALL_ITEM - 1);
    });

    it('should increment itemCounter', () => {
        service.setItemCounter(GameSizes.BIG);
        service.incrementItemCounter();
        expect(service.observeItemCounter().getValue()).toEqual(ItemCounts.BIG_ITEM + 1);
        service.setItemCounter(GameSizes.MEDIUM);
        service.incrementItemCounter();
        expect(service.observeItemCounter().getValue()).toEqual(ItemCounts.MED_ITEM + 1);
        service.setItemCounter(GameSizes.SMALL);
        service.incrementItemCounter();
        expect(service.observeItemCounter().getValue()).toEqual(ItemCounts.SMALL_ITEM + 1);
    });

    it('should decrement itemCounter', () => {
        service.setItemCounter(GameSizes.BIG);
        service.decrementItemCounter();
        expect(service.observeItemCounter().getValue()).toEqual(ItemCounts.BIG_ITEM - 1);
        service.setItemCounter(GameSizes.MEDIUM);
        service.decrementItemCounter();
        expect(service.observeItemCounter().getValue()).toEqual(ItemCounts.MED_ITEM - 1);
        service.setItemCounter(GameSizes.SMALL);
        service.decrementItemCounter();
        expect(service.observeItemCounter().getValue()).toEqual(ItemCounts.SMALL_ITEM - 1);
    });

    describe('onDragStart', () => {
        it('should set isDragging to true', () => {
            const mockEvent = new DragEvent('dragstart');
            service.onDragStart(mockEvent, 'testItem', 'testItem');
            expect(service.getIsDragging()).toBeTrue();
        });

        it('should set data transfer', () => {
            const mockEvent = new DragEvent('dragstart');
            Object.defineProperty(mockEvent, 'dataTransfer', {
                value: jasmine.createSpyObj('DataTransfer', ['setData']),
            });
            service.onDragStart(mockEvent, 'testItem', 'testItem');
            expect(mockEvent.dataTransfer?.setData).toHaveBeenCalledWith('text', 'testItem,testItem');
        });

        it('should modify target element style', () => {
            const mockTarget = document.createElement('div');
            const mockEvent = new DragEvent('dragstart');
            Object.defineProperty(mockEvent, 'target', { value: mockTarget });
            service.onDragStart(mockEvent, 'testItem', 'testItem');
            expect(mockTarget.style.opacity).toBe('0.4');
            expect(mockTarget.draggable).toBeFalse();
        });
    });

    describe('onDragEnd', () => {
        it('should set isDragging to false', (done) => {
            const mockEvent = new DragEvent('dragend');
            service.setIsDragging(true);
            service.onDragEnd(mockEvent);
            setTimeout(() => {
                expect(service.getIsDragging()).toBeFalse();
                done();
            }, 0);
        });

        it('should reset target element style if not dropped', (done) => {
            const mockTarget = document.createElement('div');
            const mockEvent = new DragEvent('dragend');
            Object.defineProperty(mockEvent, 'target', { value: mockTarget });
            service.setIsDragging(true);
            service.onDragEnd(mockEvent);
            setTimeout(() => {
                expect(mockTarget.style.opacity).toBe('1');
                expect(mockTarget.style.cursor).toBe('grab');
                expect(mockTarget.draggable).toBeTrue();
                done();
            }, 0);
        });

        it('should handle item-container parent', () => {
            const mockParent = document.createElement('div');
            mockParent.classList.add('item-container');
            const mockTarget = document.createElement('div');
            mockParent.appendChild(mockTarget);
            const mockEvent = new DragEvent('dragend');
            Object.defineProperty(mockEvent, 'target', { value: mockTarget });
            service.onDragEnd(mockEvent);
            expect(mockTarget.style.opacity).toBe('1');
            expect(mockTarget.draggable).toBeTrue();
            expect(mockTarget.style.cursor).toBe('grab');
        });

        it('should handle tile parent', () => {
            const mockParent = document.createElement('div');
            mockParent.classList.add('tile');
            const mockTarget = document.createElement('div');
            mockParent.appendChild(mockTarget);
            const mockEvent = new DragEvent('dragend');
            Object.defineProperty(mockEvent, 'target', { value: mockTarget });
            const preventDefaultSpy = spyOn(mockEvent, 'preventDefault');
            service.onDragEnd(mockEvent);
            expect(preventDefaultSpy).toHaveBeenCalled();
            expect(mockTarget.style.opacity).toBe('1');
            expect(mockTarget.draggable).toBeTrue();
            expect(mockTarget.style.cursor).toBe('grab');
        });

        it('should decrement itemCounter if dragged element is Item', () => {
            const mockTarget = document.createElement('div');
            mockTarget.id = ItemId.Item1;
            const mockEvent = new DragEvent('dragend');
            Object.defineProperty(mockEvent, 'target', { value: mockTarget });

            const initialCount = service['itemCounter'].value;
            service.onDragEnd(mockEvent);

            expect(service['itemCounter'].value).toBe(initialCount - 1);
        });
        it('should decrement startCounter if dragged element is StartPoint', () => {
            const mockTarget = document.createElement('div');
            mockTarget.id = ItemId.ItemStartingPointRed;
            const mockEvent = new DragEvent('dragend');
            Object.defineProperty(mockEvent, 'target', { value: mockTarget });

            const initialCount = service['startCounter'].value;
            service.onDragEnd(mockEvent);

            expect(service['startCounter'].value).toBe(initialCount - 1);
        });
    });

    describe('giveItemId', () => {
        it('should handle item-7 with multiple instances', () => {
            const grid: BoardCell[][] = [
                [{ tile: TileTypes.DEFAULT, item: { name: ItemId.Item7 + 'A', description: '' } }],
                [{ tile: TileTypes.DEFAULT, item: { name: ItemId.Item7 + 'B', description: '' } }],
            ];

            expect(service.giveItemId(ItemId.Item1, grid)).toBe(ItemId.Item1);
            expect(service.giveItemId(ItemId.Item7, grid)).toBe(ItemId.Item7 + 'C');
        });

        it('should handle suffix overflow', () => {
            const ALPHABET_LENGTH = 26;
            const LETTER_VALUE = 65;
            const grid: BoardCell[][] = [
                [...Array(ALPHABET_LENGTH)].map((_, i) => ({
                    tile: TileTypes.DEFAULT,
                    item: { name: `${ItemId.Item7}${String.fromCharCode(LETTER_VALUE + i)}`, description: '' },
                })),
            ];
            expect(service.giveItemId(ItemId.Item7, grid)).toBe(ItemId.Item7 + 'A1');
        });
    });
    describe('incrementObject', () => {
        it('should increment start counter for starting point item', () => {
            const mockElement = document.createElement('div');
            mockElement.id = ItemId.ItemStartingPointRed;
            spyOn(service, 'incrementStartCounter');

            service.incrementObject(mockElement);

            expect(service.incrementStartCounter).toHaveBeenCalled();
        });

        it('should increment item counter for numbered item', () => {
            const mockElement = document.createElement('div');
            mockElement.id = 'item1';
            spyOn(service, 'incrementItemCounter');

            service.incrementObject(mockElement);

            expect(service.incrementItemCounter).toHaveBeenCalled();
        });

        it('should not increment any counter for other items', () => {
            const mockElement = document.createElement('div');
            mockElement.id = 'someOtherItem';
            spyOn(service, 'incrementStartCounter');
            spyOn(service, 'incrementItemCounter');

            service.incrementObject(mockElement);

            expect(service.incrementStartCounter).not.toHaveBeenCalled();
            expect(service.incrementItemCounter).not.toHaveBeenCalled();
        });
    });

    describe('decrementObject', () => {
        it('should decrement start counter for starting point item', () => {
            const mockElement = document.createElement('div');
            mockElement.id = ItemId.ItemStartingPointRed;
            spyOn(service, 'decrementStartCounter');

            service.decrementObject(mockElement);

            expect(service.decrementStartCounter).toHaveBeenCalled();
        });

        it('should decrement item counter for numbered item', () => {
            const mockElement = document.createElement('div');
            mockElement.id = 'item1';
            spyOn(service, 'decrementItemCounter');

            service.decrementObject(mockElement);

            expect(service.decrementItemCounter).toHaveBeenCalled();
        });

        it('should not decrement any counter for other items', () => {
            const mockElement = document.createElement('div');
            mockElement.id = 'someOtherItem';
            spyOn(service, 'decrementStartCounter');
            spyOn(service, 'decrementItemCounter');

            service.decrementObject(mockElement);

            expect(service.decrementStartCounter).not.toHaveBeenCalled();
            expect(service.decrementItemCounter).not.toHaveBeenCalled();
        });
    });
});
