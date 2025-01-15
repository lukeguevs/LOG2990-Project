import { Component, EventEmitter, Output } from '@angular/core';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
})
export class TileBarComponent {
    @Output() dragged = new EventEmitter<string>();

    onDragStart(event: DragEvent, item: string) {
        event.dataTransfer?.setData('text', item); // Optionally store item data
        this.dragged.emit(item); // Emit the dragged item to the parent
    }
}
