import { Component } from '@angular/core';
import { DescriptionComponent } from '@app/components/description/description.component';
import { GameGridComponent } from '@app/components/game-grid/game-grid.component';
import { ItemBarComponent } from '@app/components/item-bar/item-bar.component';
import { TileBarComponent } from '@app/components/tile-bar/tile-bar.component';
import { TileType } from '@common/enum';

@Component({
    selector: 'app-game-page',
    templateUrl: './editor-page.component.html',
    styleUrls: ['./editor-page.component.scss'],
    imports: [DescriptionComponent, TileBarComponent, ItemBarComponent, GameGridComponent],
    standalone: true,
})
export class EditorPageComponent {
    clickedObject: TileType = TileType.BASE;
    isSaving: boolean = false;

    onItemClick(item: TileType) {
        this.clickedObject = item;
    }

    toggleIsSaving(newValue: boolean) {
        this.isSaving = newValue;
    }
}
