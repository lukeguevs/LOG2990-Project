import { Component, HostListener, OnInit } from '@angular/core';
import { MatTooltip } from '@angular/material/tooltip';
import { DragDropService } from '@app/services/drag-drop.service';
import { Grid } from '@common/constants';
import { ItemService } from '@app/services/item.service';
import { groupedItems, Item, ItemId, Section } from '@app/interfaces/items';
import { GridService } from '@app/services/grid-service.service';

@Component({
    selector: 'app-item-bar',
    standalone: true,
    templateUrl: './item-bar.component.html',
    styleUrls: ['./item-bar.component.scss'],
    imports: [MatTooltip],
})
export class ItemBarComponent implements OnInit {
    protected readonly groupedItems = groupedItems;
    constructor(
        private dragDropService: DragDropService,
        private itemService: ItemService,
        private gridService: GridService,
    ) {
        this.dragDropService.observeItemCounter().subscribe((itemCount) => {
            if (itemCount === 0) {
                this.itemService.updateItemStyles(itemCount === 0);
            } else if (itemCount > 0) {
                this.itemService.updateItemStyles(itemCount === 0);
                const item = document.getElementById(ItemId.Item7) as HTMLElement;
                this.dragDropService.setDraggable(item, true);
            }
        });
    }

    @HostListener('document:dragend', ['$event'])
    onDragEnd(event: DragEvent) {
        this.dragDropService.onDragEnd(event);
    }

    ngOnInit() {
        const game = sessionStorage.getItem('gameToEdit');
        if (game && game !== 'undefined') {
            const gameObject = JSON.parse(game) as Grid;
            this.itemService.setSize(+gameObject.gridSize);
            this.itemService.setMode(gameObject.gameMode);
        }
    }

    onDragStart(event: DragEvent, item: string, itemDescription: string): void {
        this.dragDropService.onDragStart(event, item, itemDescription);
    }

    getItemLeft() {
        const itemCount: number = this.dragDropService.observeItemCounter().value;
        return `Items restants à placer: ${itemCount}`;
    }

    onDrop(event: DragEvent) {
        this.dragDropService.setIsDragging(false);
        let id = event.dataTransfer?.getData('text')?.split(',')[0];
        if (id) {
            let item;
            if (id.includes('tile-')) {
                item = document.getElementById(id);
                item?.parentElement?.removeChild(item);
                id = id.replace('tile-', '');
                item = document.getElementById(id);
                if (item) this.dragDropService.setDraggable(item, true);
                this.gridService.isDeleting = true;
                this.gridService.isMoving = false;
                this.gridService.updateItem(this.gridService.draggedItemCoords[0], this.gridService.draggedItemCoords[1]);
            } else {
                item = document.getElementById(id);
                if (item) this.dragDropService.setDraggable(item, true);
                this.dragDropService.incrementItemCounter();
            }
        }
    }
    allowDrop(event: DragEvent) {
        event.preventDefault();
    }
    filterSectionsByMode(sections: Section[]): Section[] {
        return this.itemService.filterSectionsByMode(sections);
    }
    filterItemsByMapSize(items: Item[][]): Item[][] {
        return this.itemService.filterItemsByMapSize(items);
    }
}
