import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class DragDropService {
    private isDragging: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

    getIsDragging() {
        return this.isDragging.value;
    }

    setIsDragging(isDragging: boolean): void {
        this.isDragging.next(isDragging);
    }
}
