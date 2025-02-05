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
    backGround: string = 'assets/creationCardsBG.png';
    isVisible: boolean = true;
    username: string = '';
    constructor(private router: Router) {}

    validateUsername(): void {
        if (this.username.trim()) {
            this.isVisible = false;
            this.router.navigate(['/loading']);
        }
    }

    xButtonClick() {
        this.isVisible = false;
    }
}
