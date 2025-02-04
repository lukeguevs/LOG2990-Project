import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { DragDropService } from '@app/services/drag-drop.service';
import { TileType } from '@common/enum';
import { TILE_IMAGES } from 'src/assets/images/imagePaths';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
    imports: [CommonModule, MatTooltip, MatTooltipModule],
})
export class TileBarComponent implements OnInit {
    @Output() clicked = new EventEmitter<TileType>();
    tiles = [TileType.ICE, TileType.WATER, TileType.DOOR, TileType.WALL];
    preloadTiles: TileType[] = [TileType.BASE, TileType.ODOOR];

    tileDescriptions = new Map<string, string>([
        ['Eau', "Tuile d'eau, ralenti beaucoup le mouvement. Appuyer pour sélectionner."],
        ['Glace', "Tuile de glace, n'affecte pas le mouvement. Appuyer pour sélectionner."],
        [
            'Porte',
            'Permet de bloquer ou permettre le chemin.  Appuyer pour sélectionner.\n ' +
                "Si la porte est sélectionnée, cliquer sur un autre porte pour l'ouvrir.",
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
            this.clicked.emit(TileType.BASE);
        });
    }

    getTileImage(tile: TileType): string {
        return TILE_IMAGES.get(tile) as string;
    }

    onClick(tile: TileType) {
        if (this.currentTileDescription !== tile) {
            this.currentTileDescription = tile;
            this.clicked.emit(tile);
        } else {
            this.currentTileDescription = '';
            this.clicked.emit(TileType.BASE);
        }
    }
}
