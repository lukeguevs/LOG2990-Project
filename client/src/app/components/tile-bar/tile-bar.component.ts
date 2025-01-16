import { Component, EventEmitter, Output } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
    imports: [NgClass],
})
export class TileBarComponent {
    @Output() clicked = new EventEmitter<string>();
    selectedTile: string = '';

    onClick(event: MouseEvent, tile: string) {
        if (!(this.selectedTile === tile)) {
            this.selectedTile = tile;
            this.clicked.emit(tile);
        } else {
            this.selectedTile = '';
            this.clicked.emit('');
        }
    }
}
