import { Component } from '@angular/core';
import { TileBarComponent } from '@app/components/tile-bar/tile-bar.component';
import { ItemBarComponent } from '@app/components/item-bar/item-bar.component';
import { GameGridComponent } from '@app/components/game-grid/game-grid.component';

@Component({
    selector: 'app-game-page',
    templateUrl: './editor-page.component.html',
    styleUrls: ['./editor-page.component.scss'],
    imports: [TileBarComponent, ItemBarComponent, GameGridComponent],
    standalone: true,
})
export class EditorPageComponent {
    clickedObject: string = '';

    onItemClick(item: string) {
        this.clickedObject = item;
    }

    onTileDropped(event: { rowIndex: number; colIndex: number }) {
        alert(`Item dropped at row: ${event.rowIndex}, col: ${event.colIndex}`);
    }
}
