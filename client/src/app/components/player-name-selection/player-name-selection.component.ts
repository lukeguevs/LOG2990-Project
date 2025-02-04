import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
    selector: 'app-player-name-selection',
    imports: [FormsModule],
    standalone: true,
    templateUrl: './player-name-selection.component.html',
    styleUrl: './player-name-selection.component.scss',
})
export class PlayerNameSelectionComponent {
    constructor(private router: Router) {}
    BG: string = 'assets/creationCardsBG.png';
    // xButton: string = 'assets/xButton.png';
    isVisible: boolean = true;
    username: string = '';

    validateUsername(): void {
        if (this.username.trim()) {
            this.isVisible = false;
            console.log('Pseudo validé :', this.username);
            this.router.navigate(['/loading']);
        }
    }

    xButtonClick() {
        this.isVisible = false;
    }
}
