import { Component, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { GridGame } from '@app/classes/grid';

@Component({
    selector: 'app-map-settings',
    standalone: true,
    templateUrl: './map-settings.component.html',
    styleUrls: ['./map-settings.component.scss'],
    imports: [FormsModule],
})
export class MapSettingsComponent {
    @ViewChild('gameNameInput') gameNameInputRef!: ElementRef;
    gameName: string = '';
    gameMode: string = 'classique';
    // eslint-disable-next-line @typescript-eslint/no-magic-numbers
    mapSize: number = 10;

    constructor(private router: Router) {}

    onSubmit(): void {
        const grid = new GridGame(this.mapSize, this.gameName, this.gameMode);
        alert(grid.grid.length);
        this.router.navigate([`/editor/${this.gameName}`], {
            state: { grid },
        });
    }

    onClick(): void {
        if (!this.gameName) {
            this.gameNameInputRef.nativeElement.style.border = '5pt solid red';
            this.gameNameInputRef.nativeElement.style.color = 'red';
        }
    }

    onFilling(): void {
        this.gameNameInputRef.nativeElement.style.border = '5pt solid black';
        this.gameNameInputRef.nativeElement.style.color = 'black';
    }
}
