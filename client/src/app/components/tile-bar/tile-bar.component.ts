import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { TILE_IMAGES } from 'src/assets/images/imagePaths';

import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
    imports: [CommonModule, MatTooltip, MatTooltipModule, NgOptimizedImage],
})
export class TileBarComponent {
    @Output() clicked = new EventEmitter<string>();
    tiles = ['Glace', 'Eau', 'Porte', 'Mur'];
    preloadTiles: string[] = ['TuileDeBase', 'PorteOuverte'];

    currentTileDescription = '';

    // eslint-disable-next-line @typescript-eslint/member-ordering
    tileDescriptions = new Map<string, string>([
        ['Eau', "Tuile d'eau, ralenti beaucoup le mouvement. Appuyer pour sélectionner."],
        ['Glace', "Tuile de glace, n'affecte pas le mouvement. Appuyer pour sélectionner."],
        ['Porte', 'Permet de bloquer ou permettre le chemin.  Appuyer pour sélectionner.'],
        ['Mur', 'Bloque le chemin des joueurs.  Appuyer pour sélectionner.'],
    ]);

    getTileImage(tile: string): string {
        return TILE_IMAGES.get(tile) as string;
    }

    onClick(tile: string) {
        if (this.currentTileDescription !== tile) {
            this.currentTileDescription = tile;
            this.clicked.emit(tile);
        } else {
            this.currentTileDescription = '';
            this.clicked.emit('TuileDeBase');
        }
    }
}
