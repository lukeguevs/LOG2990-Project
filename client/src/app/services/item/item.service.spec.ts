import { TestBed } from '@angular/core/testing';
import { ItemService } from './item.service';
import { GameModes, GameSizes, ItemCounts, ItemTypes, ItemCategory } from '@common/enums';
import { Item, Section } from '@common/interfaces';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

describe('ItemService', () => {
    let service: ItemService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(), provideHttpClientTesting()]
        }).compileComponents();
        service = TestBed.inject(ItemService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('setSize', () => {
        it('should set the mapSize', () => {
            service.mapSize = GameSizes.SMALL;
            expect(service.mapSize).toBe(GameSizes.SMALL);
        });
    });

    describe('setMode', () => {
        it('should set the mode', () => {
            service.mode = 'Classic';
            expect(service.mode).toBe('Classic');
        });
    });

    describe('filterItemsByMapSize', () => {
        let items: Item[][];

        beforeEach(() => {
            items = [
                [{ id: ItemTypes.STARTING_POINT + '1' } as Item, { id: '2' } as Item],
                [{ id: '3' } as Item, { id: '4' } as Item],
                [{ id: '5' } as Item, { id: '6' } as Item],
            ];
        });

        it('should return original items if first item is not a starting point', () => {
            const nonStartingItems = [[{ id: 'non-starting' } as Item]];
            expect(service.filterItemsByMapSize(nonStartingItems)).toEqual(nonStartingItems);
        });

        it('should filter items for SMALL map size', () => {
            service.mapSize = GameSizes.SMALL;
            const result = service.filterItemsByMapSize(items);
            expect(result.length).toBe(Math.ceil(ItemCounts.SMALL_ITEM / 2));
            expect(result[0].length).toBe(2);
        });

        it('should filter items for MED map size', () => {
            service.mapSize = GameSizes.MEDIUM;
            const result = service.filterItemsByMapSize(items);
            expect(result.length).toBe(Math.ceil(ItemCounts.MED_ITEM / 2));
            expect(result[0].length).toBe(2);
        });

        it('should filter items for BIG map size', () => {
            service.mapSize = GameSizes.BIG;
            const result = service.filterItemsByMapSize(items);
            expect(result.length).toBe(Math.ceil(ItemCounts.BIG_ITEM / 2));
            expect(result[0].length).toBe(2);
        });

        it('should filter items for Random map size', () => {
            service.mapSize = GameSizes.SMALL + 1;
            const result = service.filterItemsByMapSize(items);
            expect(result.length).toBe(Math.ceil(ItemCounts.SMALL_ITEM / 2));
            expect(result[0].length).toBe(2);
        });
    });

    describe('filterSectionsByMode', () => {
        let sections: Section[];

        beforeEach(() => {
            sections = [{ label: ItemCategory.FLAG } as Section, { label: ItemCategory.RANDOM } as Section];
        });

        it('should filter out "Drapeau" section in Classic mode', () => {
            service.mode = GameModes.CLASSIC;
            const result = service.filterSectionsByMode(sections);
            expect(result.length).toBe(1);
            expect(result[0].label).toBe(ItemCategory.RANDOM);
        });

        it('should return all sections in non-Classic mode', () => {
            service.mode = GameModes.CTF;
            const result = service.filterSectionsByMode(sections);
            expect(result).toEqual(sections);
        });
    });

    describe('updateItemStyles', () => {
        let mockElement: {
            setAttribute: jasmine.Spy;
            style: {
                cursor?: string;
                opacity?: string;
            };
        };

        beforeEach(() => {
            mockElement = {
                setAttribute: jasmine.createSpy('setAttribute'),
                style: {},
            };
            spyOn(document, 'getElementById').and.returnValue(mockElement as unknown as HTMLElement);
        });

        it('should make items undraggable', () => {
            service.updateItemStyles(true);
            expect(mockElement.setAttribute).toHaveBeenCalledWith('draggable', 'false');
            expect(mockElement.style.cursor).toBe('default');
        });

        it('should make items draggable if not faded', () => {
            mockElement.style.opacity = '1';
            service.updateItemStyles(false);
            expect(mockElement.setAttribute).toHaveBeenCalledWith('draggable', 'true');
            expect(mockElement.style.cursor).toBe('grab');
        });

        it('should not change draggable state if faded', () => {
            mockElement.style.opacity = '0.4';
            service.updateItemStyles(false);
            expect(mockElement.setAttribute).not.toHaveBeenCalled();
        });
    });
});
