import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { GridTile } from '@app/interfaces/gridTile';
import { ItemCounts, GameSizes } from '@common/constants';

@Injectable({
    providedIn: 'root',
})
export class DragDropService {
    private isDragging: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
    private itemCounter: BehaviorSubject<number> = new BehaviorSubject<number>(0);

    // eslint-disable-next-line @typescript-eslint/member-ordering
    isDragging$ = this.isDragging.asObservable();

    getIsDragging() {
        return this.isDragging.value;
    }

    setIsDragging(isDragging: boolean): void {
        this.isDragging.next(isDragging);
    }

    incrementItemCounter(): void {
        this.itemCounter.next(this.itemCounter.value + 1);
    }

    decrementItemCounter(): void {
        this.itemCounter.next(this.itemCounter.value - 1);
    }

    observeItemCounter(): BehaviorSubject<number> {
        return this.itemCounter;
    }

    setItemCounter(value: number): void {
        let itemCount: number;
        switch (value) {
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
                itemCount = ItemCounts.MED_ITEM;
        }
        this.itemCounter.next(itemCount);
    }

    onDragStart(event: DragEvent, item: string, itemDescription: string): void {
        this.setIsDragging(true);
        event.dataTransfer?.setData('text', item + ',' + itemDescription);

        const target = event.target as HTMLElement;

        if (target) {
            this.setDraggable(target, false);
        }
    }

    onDragEnd(event: DragEvent) {
        const draggedItem = event.target as HTMLElement;
        const didNotDrop = this.getIsDragging();
        if (didNotDrop) {
            if (draggedItem) {
                this.setDraggable(draggedItem, true);
            }
        } else if (/\d/.test(draggedItem.id)) {
            this.itemCounter.next(this.itemCounter.value - 1);
        }
        this.setIsDragging(false);
        event.preventDefault();
        if (draggedItem?.parentElement?.classList.contains('item-container')) {
            this.setDraggable(draggedItem, true);
        } else if (draggedItem?.parentElement?.classList.contains('tile')) {
            this.setDraggable(draggedItem, true);
            event.preventDefault();
        }

        event.stopImmediatePropagation();
    }

    setDraggable(draggedItem: HTMLElement, draggable: boolean) {
        if (draggable) {
            draggedItem.style.opacity = '1';
            draggedItem.draggable = true;
            draggedItem.style.cursor = 'grab';
        } else {
            draggedItem.style.opacity = '0.25';
            draggedItem.draggable = false;
            draggedItem.style.cursor = 'default';
        }
    }

    giveItemId(id: string, grid: GridTile[][]) {
        if (id === 'item-7') {
            const items: string[] = [];
            for (const row of grid) {
                for (const tile of row) {
                    if (tile.item.name.includes(id)) {
                        items.push(tile.item.name);
                    }
                }
            }
            const newId = id;
            let suffix = 'A';
            while (items.includes(newId + suffix)) {
                suffix = String.fromCharCode(suffix.charCodeAt(0) + 1);
                if (suffix > 'Z') {
                    suffix = 'A' + (parseInt(suffix.slice(1) || '0', 10) + 1);
                }
            }
            return newId + suffix;
        } else return id;
    }
}
