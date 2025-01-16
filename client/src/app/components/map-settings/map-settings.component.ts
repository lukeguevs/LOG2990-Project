import { Component, ViewChild, ElementRef } from '@angular/core';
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
    @ViewChild('gameNameInput') gameNameInputRef!: ElementRef;
    gameName: string = '';
    gameMode: string = 'classique';
    mapSize: string = '10x10';

    constructor(private router: Router) {}

    onSubmit(): void {
        this.router.navigate([`/editor/${this.gameName}`], {
            state: { gameName: this.gameName, gameMode: this.gameMode, mapSize: this.mapSize },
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
