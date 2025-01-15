import { Component, EventEmitter, Output } from '@angular/core';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
})
export class TileBarComponent {
    @Output() clicked = new EventEmitter<string>();

    onClick(event: MouseEvent, item: string) {
        this.clicked.emit(item);
    }
}
