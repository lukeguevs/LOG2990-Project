import { Component } from '@angular/core';
import { DragDropService } from '@app/services/drag-drop.service';

@Component({
    selector: 'app-item-bar',
    standalone: true,
    templateUrl: './item-bar.component.html',
    styleUrls: ['./item-bar.component.scss'],
})
export class ItemBarComponent {
    constructor(private dragDropService: DragDropService) {}

    onDragStart(event: DragEvent, item: string): void {
        this.dragDropService.setIsDragging(true);
        event.dataTransfer?.setData('text', item);

        const target = event.target as HTMLElement;

        if (target) {
            target.style.opacity = '0.5';
            target.draggable = false;

        }
    }

    onDragEnd(event: DragEvent) {
        const id = event.dataTransfer?.getData('text');
        // @ts-ignore
        const draggedItem = document.getElementById(id);
        setTimeout(() => {
            const didNotDrop = this.dragDropService.getIsDragging();
            if (didNotDrop) {
                if (draggedItem) {
                    draggedItem.style.opacity = '1';
                    draggedItem.style.cursor = 'grab';
                    draggedItem.draggable = true;
                }
            } else {
                if (draggedItem) {
                    draggedItem.style.cursor = 'default';
                }
            }
            this.dragDropService.setIsDragging(false);
        }, 0);
        event.preventDefault();
    }

    allowDrop(event: DragEvent) {
        event.preventDefault();
    }
}
