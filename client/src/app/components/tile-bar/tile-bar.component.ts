import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { DragDropService } from '@app/services/drag-drop.service';
import { TILE_IMAGES } from 'src/assets/images/imagePaths';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
    imports: [CommonModule, MatTooltip, MatTooltipModule],
})
export class TileBarComponent implements OnInit {
    @Output() clicked = new EventEmitter<string>();
    tiles = ['Glace', 'Eau', 'Porte', 'Mur'];
    preloadTiles: string[] = ['TuileDeBase', 'PorteOuverte'];

    tileDescriptions = new Map<string, string>([
        ['Eau', "Tuile d'eau, ralenti beaucoup le mouvement. Appuyer pour sélectionner."],
        ['Glace', "Tuile de glace, n'affecte pas le mouvement. Appuyer pour sélectionner."],
        [
            'Porte',
            'Permet de bloquer ou permettre le chemin.  Appuyer pour sélectionner.\n ' +
                "Si la porte est sélectionnée, cliquer sur une autre porte pour l'ouvrir.",
        ],
        ['Mur', 'Bloque le chemin des joueurs.  Appuyer pour sélectionner.'],
    ]);

    currentTileDescription = '';

    constructor(private dragDropService: DragDropService) {}

    ngOnInit() {
        this.dragDropService.isDragging$.subscribe((isDragging) => {
            if (isDragging) {
                this.currentTileDescription = '';
            }
            this.clicked.emit('TuileDeBase');
        });
    }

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
