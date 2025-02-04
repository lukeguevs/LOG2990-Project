import { Component } from '@angular/core';
import { PlayerNameSelectionComponent } from '@app/components/player-name-selection/player-name-selection.component';
import { RouterLink } from '@angular/router';


@Component({
    selector: 'app-character-selection-page',
    imports: [PlayerNameSelectionComponent, RouterLink],
    standalone: true,
    templateUrl: './character-selection-page.component.html',
    styleUrl: './character-selection-page.component.scss',
})
export class CharacterSelectionPageComponent {}
