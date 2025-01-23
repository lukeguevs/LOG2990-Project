import { Component, HostListener } from '@angular/core';
import { DragDropService } from '@app/services/drag-drop.service';
import { MatTooltip } from '@angular/material/tooltip';
import { NgFor } from '@angular/common';

@Component({
    selector: 'app-item-bar',
    standalone: true,
    templateUrl: './item-bar.component.html',
    styleUrls: ['./item-bar.component.scss'],
    imports: [MatTooltip, NgFor],
})
export class ItemBarComponent {
    constructor(private dragDropService: DragDropService) {}

    groupedItems = [
        {
          label: 'Items Attribut',
          items: [
            { id: 'item-1' },
            { id: 'item-2' }
          ]
        },
        {
          label: 'Items Condition',
          items: [
            { id: 'item-3' },
            { id: 'item-4' }
          ]
        },
        {
          label: 'Items Fonctionnement',
          items: [
            { id: 'item-5' },
            { id: 'item-6' }
          ]
        },
        {
          label: 'Drapeau',
          items: [
            { id: 'item-7' }
          ]
        }
      ];

    @HostListener('document:dragend', ['$event'])
    onDragEnd(event: DragEvent) {
        this.dragDropService.onDragEnd(event);
    }

    onDragStart(event: DragEvent, item: string): void {
        this.dragDropService.onDragStart(event, item);
    }

    onDrop(event: DragEvent) {
        this.dragDropService.setIsDragging(false);
        const target = event.target as HTMLElement;
        const id = event.dataTransfer?.getData('text');
        if (target) {
            target.style.opacity = '1';
            target.draggable = true;
            target.style.cursor = 'grab';
        }
        if (id) {
            const item = document.getElementById(id);
            item?.parentElement?.removeChild(item);
        }
    }

    allowDrop(event: DragEvent) {
        event.preventDefault();
    }
}
