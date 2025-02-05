import { Injectable } from '@angular/core';
import { GameSizes, ItemCounts, ItemTypes } from '@common/constants';
import { groupedItems, Item, Section } from '@app/interfaces/items';

@Injectable({
    providedIn: 'root',
})
export class ItemService {
    mode: string;
    mapSize: number;

    setSize(size: number) {
        this.mapSize = size;
    }

    setMode(mode: string) {
        this.mode = mode;
    }
    filterItemsByMapSize(items: Item[][]): Item[][] {
        let itemCount: number;
        if (items[0][0].id.includes(ItemTypes.STARTINGPOINT)) {
            switch (this.mapSize) {
                case GameSizes.SMALL:
                    itemCount = ItemCounts.SMALL_ITEM;
                    break;
                case GameSizes.MED:
                    itemCount = ItemCounts.MED_ITEM;
                    break;
                case GameSizes.BIG:
                    itemCount = ItemCounts.BIG_ITEM;
                    break;
                default:
                    itemCount = ItemCounts.SMALL_ITEM;
            }
        } else {
            return items;
        }
        return items.slice(0, Math.ceil(itemCount / 2)).map((row) => row.slice(0, 2));
    }

    filterSectionsByMode(sections: Section[]): Section[] {
        if (this.mode === 'Classic') {
            return sections.filter((section) => section.label !== 'Drapeau');
        }
        return sections;
    }

    updateItemStyles(makeUndraggable: boolean): void {
        groupedItems[0].sections.forEach((section) => {
            section.items.forEach((row) => {
                row.forEach((item) => {
                    if (/\d/.test(item.id)) {
                        const element = document.getElementById(item.id);
                        if (element) {
                            if (makeUndraggable) {
                                element.setAttribute('draggable', 'false');
                                element.style.cursor = 'default';
                            } else if (!(element.style.opacity === '0.25')) {
                                element.setAttribute('draggable', 'true');
                                element.style.cursor = 'grab';
                            }
                        }
                    }
                });
            });
        });
    }
}
