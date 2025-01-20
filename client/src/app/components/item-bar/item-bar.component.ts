import { Component, HostListener } from '@angular/core';
import { DragDropService } from '@app/services/drag-drop.service';

@Component({
    selector: 'app-item-bar',
    standalone: true,
    templateUrl: './item-bar.component.html',
    styleUrls: ['./item-bar.component.scss'],
})
export class ItemBarComponent {
    constructor(private dragDropService: DragDropService) {}

    @HostListener('document:dragend', ['$event'])
    onDragEnd(event: DragEvent) {
        const draggedItem = event.target as HTMLElement;
        setTimeout(() => {
            const didNotDrop = this.dragDropService.getIsDragging();
            if (didNotDrop) {
                if (draggedItem) {
                    draggedItem.style.opacity = '1';
                    draggedItem.style.cursor = 'grab';
                    draggedItem.draggable = true;
                }
            }
            this.dragDropService.setIsDragging(false);
        }, 0);
        event.preventDefault();
        if (draggedItem?.parentElement?.classList.contains('item-container')) {
            draggedItem.style.opacity = '1';
            draggedItem.draggable = true;
            draggedItem.style.cursor = 'grab';
        }
    }

    onDragStart(event: DragEvent, item: string): void {
        this.dragDropService.setIsDragging(true);
        event.dataTransfer?.setData('text', item);

        const target = event.target as HTMLElement;

        if (target) {
            target.style.opacity = '0.5';
            target.draggable = false;
        }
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
