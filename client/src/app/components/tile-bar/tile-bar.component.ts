import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { DragDropService } from '@app/services/drag-drop.service';
import { PRELOAD_TILES, TILE_DESCRIPTIONS, TILE_IMAGES, TILES, TileTypes } from '@common/constants';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
    imports: [CommonModule, MatTooltip, MatTooltipModule],
})
export class TileBarComponent implements OnInit {
    @Output() clicked = new EventEmitter<TileTypes>();

    currentTileDescription = '';

    readonly tiles = TILES.filter((tile) => !PRELOAD_TILES.includes(tile));
    readonly preloadTiles = PRELOAD_TILES;
    readonly tileDescriptions = TILE_DESCRIPTIONS;

    constructor(private dragDropService: DragDropService) {}

    ngOnInit() {
        this.dragDropService.isDragging$.subscribe((isDragging) => {
            if (isDragging) {
                this.currentTileDescription = '';
            }
            this.clicked.emit(TileTypes.DEFAULT);
        });
    }

    getTileImage(tile: TileTypes): string {
        return TILE_IMAGES.get(tile) as string;
    }

    onClick(tile: TileTypes) {
        if (this.currentTileDescription !== tile) {
            this.currentTileDescription = tile;
            this.clicked.emit(tile);
        } else {
            this.currentTileDescription = '';
            this.clicked.emit(TileTypes.DEFAULT);
        }
    }
}
