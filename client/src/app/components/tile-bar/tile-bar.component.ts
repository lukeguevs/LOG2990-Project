import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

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
    tiles = ['Ice', 'Water', 'Door', 'Wall'];

    currentTileDescription = '';

    // eslint-disable-next-line @typescript-eslint/member-ordering
    tileDescriptions = new Map<string, string>([
        ['Water', 'Water tile, useful for creating rivers.'],
        ['Ice', 'Slippery ice tile, hard to walk on.'],
        ['Door', 'A door tile, allows entry and exit.'],
        ['Wall', "Duh, it's a wall"],
    ]);

    tileImages = new Map<string, string>([
        ['Water', './assets/images/WaterTile.png'],
        ['Ice', './assets/images/IceTile.png'],
        ['Wall', './assets/images/WallTile.png'],
        ['OpenDoor', 'addDoor'],
        ['ClosedDoor', 'addDoor'],
    ]);

    getTileImage(tile: string) {
        return this.tileImages.get(tile);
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
