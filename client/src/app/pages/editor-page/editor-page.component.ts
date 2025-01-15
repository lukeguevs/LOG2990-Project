import { Component } from '@angular/core';
import { TileBarComponent } from '@app/components/tile-bar/tile-bar.component';
import { ItemBarComponent } from '@app/components/item-bar/item-bar.component';

@Component({
    selector: 'app-game-page',
    templateUrl: './editor-page.component.html',
    styleUrls: ['./editor-page.component.scss'],
    imports: [TileBarComponent, ItemBarComponent],
    standalone: true,
})
export class EditorPageComponent {}
