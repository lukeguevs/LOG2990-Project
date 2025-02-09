import { Component, Input } from '@angular/core';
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
    @Input() isVisible: boolean = false;
    username: string = '';
    constructor(private router: Router) {}

    validateUsername(): boolean {
        if (this.username.trim()) {
            return true;
        }
        return false;
    }

    xButtonClick() {
        this.isVisible = false;
    }
    validateButtonClick() {
        this.isVisible = false;
        this.router.navigate(['/loading']);
    }
}
