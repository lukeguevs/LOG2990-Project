import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTooltip } from '@angular/material/tooltip';

const GRID_SIZE_SMALL = 10;

@Component({
    selector: 'app-map-settings',
    standalone: true,
    templateUrl: './map-settings.component.html',
    styleUrls: ['./map-settings.component.scss'],
    imports: [FormsModule, MatTooltip],
})
export class MapSettingsComponent {
    gameMode: string = 'Classic';
    mapSize: number = GRID_SIZE_SMALL;

    constructor(private router: Router) {}

    async onSubmit(): Promise<void> {
        sessionStorage.clear();
        const gameToEdit = { gridSize: this.mapSize, gameMode: this.gameMode };
        sessionStorage.setItem('gameToEdit', JSON.stringify(gameToEdit));
        await this.router.navigate(['map-editor']);
    }
}
