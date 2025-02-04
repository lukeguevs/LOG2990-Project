import { Component } from '@angular/core';
import { DescriptionComponent } from '@app/components/description/description.component';
import { TileTypes } from '@common/constants';

@Component({
    selector: 'app-game-page',
    templateUrl: './editor-page.component.html',
    styleUrls: ['./editor-page.component.scss'],
    imports: [DescriptionComponent, TileBarComponent, ItemBarComponent, GameGridComponent],
    standalone: true,
})
export class EditorPageComponent {
    clickedObject: string = TileTypes.DEFAULT;
    isSaving: boolean = false;

    onItemClick(item: TileType) {
        this.clickedObject = item;
    }

    toggleIsSaving(newValue: boolean) {
        this.isSaving = newValue;
    }
}
