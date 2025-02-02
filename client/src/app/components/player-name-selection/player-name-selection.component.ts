import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-player-name-selection',
  imports: [FormsModule, RouterLink],
  standalone: true,
  templateUrl: './player-name-selection.component.html',
  styleUrl: './player-name-selection.component.scss'
})
export class PlayerNameSelectionComponent {
  BG: string = 'assets/creationCardsBG.png';
  isVisible: boolean = true;
  username: string = '';

  validateUsername(): void {
    if (this.username.trim()) {
      this.isVisible = false;
      console.log('Pseudo enregistré:', this.username);
    }
  }
}
