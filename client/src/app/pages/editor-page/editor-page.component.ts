import { Component } from '@angular/core';
import { TileBarComponent } from '@app/components/tile-bar/tile-bar.component';
import { ItemBarComponent } from '@app/components/item-bar/item-bar.component';
import { GameGridComponent } from '@app/components/game-grid/game-grid.component';
import { DescriptionComponent } from '@app/components/description/description.component';
import { NgIf } from '@angular/common';

@Component({
    selector: 'app-game-page',
    templateUrl: './editor-page.component.html',
    styleUrls: ['./editor-page.component.scss'],
    imports: [ DescriptionComponent ,TileBarComponent, ItemBarComponent, GameGridComponent, NgIf],
    standalone: true,
})
export class EditorPageComponent {
    clickedObject: string = 'TuileDeBase';
    isSaving: boolean = false;

    onItemClick(item: string) {
        this.clickedObject = item;
    }

    toggleIsSaving(newValue: boolean) {
        this.isSaving = newValue;
    }
}
