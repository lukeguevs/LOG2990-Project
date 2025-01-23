import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class DragDropService {
    private isDragging: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

    isDragging$ = this.isDragging.asObservable();

    getIsDragging() {
        return this.isDragging.value;
    }

    setIsDragging(isDragging: boolean): void {
        this.isDragging.next(isDragging);
    }

    onDragStart(event: DragEvent, item: string): void {
        this.setIsDragging(true);
        event.dataTransfer?.setData('text', item);
        
        const target = event.target as HTMLElement;
        
        if (target) {
            target.style.opacity = '0.5';
            target.draggable = false;
        }
    }

    onDragEnd(event: DragEvent) {
        const draggedItem = event.target as HTMLElement;
            const didNotDrop = this.getIsDragging();
            if (didNotDrop) {
                if (draggedItem) {
                    draggedItem.style.opacity = '1';
                    draggedItem.style.cursor = 'grab';
                    draggedItem.draggable = true;
                }
            }
            this.setIsDragging(false);
        event.preventDefault();
        if (draggedItem?.parentElement?.classList.contains('item-container')) {
            draggedItem.style.opacity = '1';
            draggedItem.draggable = true;
            draggedItem.style.cursor = 'grab';
            
        } else if (draggedItem?.parentElement?.classList.contains('tile')) {
            draggedItem.style.opacity = '1';
            draggedItem.draggable = true;
            draggedItem.style.cursor = 'grab';
            event.preventDefault();
        }
            
        event.stopImmediatePropagation();
    }
}
