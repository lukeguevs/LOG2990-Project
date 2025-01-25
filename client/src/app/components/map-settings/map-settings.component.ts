import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

const GRID_SIZE_SMALL = 10;

@Component({
    selector: 'app-map-settings',
    standalone: true,
    templateUrl: './map-settings.component.html',
    styleUrls: ['./map-settings.component.scss'],
    imports: [FormsModule],
})
export class MapSettingsComponent {
    gameMode: string = 'classique';
    mapSize: number = GRID_SIZE_SMALL;

    constructor(private router: Router) {}

    async onSubmit(): Promise<void> {
        sessionStorage.clear();
        const gameToEdit = { gridSize: this.mapSize, gameMode: this.gameMode };
        sessionStorage.setItem('gameToEdit', JSON.stringify(gameToEdit));
        await this.router.navigate(['map-editor']);
    }
}
