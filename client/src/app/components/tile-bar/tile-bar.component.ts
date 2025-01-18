import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TILE_IMAGES } from 'src/assets/images/imagePaths';

import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
    imports: [CommonModule, MatTooltip, MatTooltipModule],
})
export class TileBarComponent {
    @Output() clicked = new EventEmitter<string>();
    tiles = ['Glace', 'Eau', 'Porte', 'Mur'];

    currentTileDescription = '';

    // eslint-disable-next-line @typescript-eslint/member-ordering
    tileDescriptions = new Map<string, string>([
        ['Eau', 'Water tile, useful for creating rivers.'],
        ['Glace', 'Slippery ice tile, hard to walk on.'],
        ['Porte', 'A door tile, allows entry and exit.'],
        ['Mur', "Duh, it's a wall"],
    ]);


    getTileImage(tile: string) {
        console.log("here");
        return TILE_IMAGES.get(tile);
    }

    onClick(tile: string) {
        if (this.currentTileDescription !== tile) {
            this.currentTileDescription = tile;
            this.clicked.emit(tile);
        } else {
            this.currentTileDescription = '';
            this.clicked.emit('');
        }
    }
}
