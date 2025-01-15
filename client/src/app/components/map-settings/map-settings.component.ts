import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
    selector: 'app-map-settings',
    standalone: true,
    templateUrl: './map-settings.component.html',
    styleUrls: ['./map-settings.component.scss'],
    imports: [FormsModule],
})
export class MapSettingsComponent {
    gameName: string = '';
    gameMode: string = 'classique';
    mapSize: string = '10x10';

    constructor(private router: Router) {}

    onSubmit(): void {
        const newId = 1;
        this.router.navigate([`/editor/${newId}`]);
    }
}
