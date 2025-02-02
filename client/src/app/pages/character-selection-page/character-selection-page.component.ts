import { Component } from '@angular/core';
import { PlayerNameSelectionComponent } from '@app/components/player-name-selection/player-name-selection.component';

@Component({
    selector: 'app-character-selection-page',
    imports: [PlayerNameSelectionComponent],
    standalone: true,
    templateUrl: './character-selection-page.component.html',
    styleUrl: './character-selection-page.component.scss',
})
export class CharacterSelectionPageComponent {}
