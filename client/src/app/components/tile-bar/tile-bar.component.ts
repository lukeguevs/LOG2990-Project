import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { DragDropService } from '@app/services/drag-drop.service';
import { PRELOAD_TILES, TILE_DESCRIPTIONS, TILE_IMAGES, TILES, TileTypes } from '@common/constants';
import { GridService } from '@app/services/grid-service.service';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
    imports: [CommonModule, MatTooltip, MatTooltipModule],
})
export class TileBarComponent implements OnInit {
    currentTileDescription = '';

    readonly tiles = TILES.filter((tile) => !PRELOAD_TILES.includes(tile));
    readonly preloadTiles = PRELOAD_TILES;
    readonly tileDescriptions = TILE_DESCRIPTIONS;

    constructor(
        private dragDropService: DragDropService,
        private gridService: GridService,
    ) {}

    ngOnInit() {
        this.dragDropService.isDragging$.subscribe((isDragging) => {
            if (isDragging) {
                this.currentTileDescription = '';
            }
            this.gridService.clickedObject = TileTypes.DEFAULT;
        });
    }

    getTileImage(tile: TileTypes): string {
        return TILE_IMAGES.get(tile) as string;
    }

    onClick(tile: TileTypes) {
        if (this.currentTileDescription !== tile) {
            this.currentTileDescription = tile;
            this.gridService.clickedObject = tile;
        } else {
            this.currentTileDescription = '';
            this.gridService.clickedObject = TileTypes.DEFAULT;
        }
    }
}
