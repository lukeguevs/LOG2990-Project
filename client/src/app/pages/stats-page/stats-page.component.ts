import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
const BASE_STATS = 4;
const UPGRADED_STATS = 6;
@Component({
  selector: 'app-stats-page',
  imports: [CommonModule, RouterLink],
  standalone: true,
  templateUrl: './stats-page.component.html',
  styleUrl: './stats-page.component.scss'
})

export class StatsPageComponent {
  @Input() characterImage: string = 'assets/Avatar_GIF/Amber.gif';
  life: number = BASE_STATS;
  speed: number = BASE_STATS;
  attack: number = BASE_STATS;
  defense: number = BASE_STATS;
  max: number = UPGRADED_STATS;
  errorMessage :string = '';

  constructor(private router: Router) {}

  diceArray(statValue: number): number[] {
    return Array.from({ length: statValue }, (_, i) => i + 1);
  }

  getDiceFace(face: number): string {
    return `assets/dice_faces/dice${face}.png`;  
  }

  canValidate(): boolean {
    return (this.life == this.max|| this.speed == this.max) && (this.attack == this.max || this.defense == this.max);
}

validateStats() {
    if (!this.canValidate()) {
        this.errorMessage = "Vous devez attribuer des points à au moins une statistique dans Vie/Rapidité et Attaque/Défense.";
    } else {
        this.errorMessage = '';
        this.router.navigate(['/loading']);
    }
}
  toggleLife(index: number) {
    if (this.life < 6) {
      this.life = Math.min(6, this.life + 2);  
      if (this.life === 6) {
        this.speed = 4; 
      }
    }
  }

  toggleSpeed(index: number) {
    if (this.speed < 6) {
      this.speed = Math.min(6, this.speed + 2);
      if (this.speed === 6) {
        this.life = 4; 
      }
    }
  }
    toggleAttack(index: number) {
      if (this.attack < 6) {
        this.attack = Math.min(6, this.attack + 2);  
        if (this.attack === 6) {
          this.defense = 4;  
        }
      }
    }

    toggleDefense(index: number) {
      if (this.defense < 6) {
        this.defense = Math.min(6, this.defense + 2);  
        if (this.defense === 6) {
          this.attack = 4;  
        }
      }
    }
}
