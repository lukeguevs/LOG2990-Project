import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
// import { Router, RouterLink } from '@angular/router';
const BASE_STATS = 4;
const UPGRADED_STATS = 6;
@Component({
  selector: 'app-stats-page',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './stats-page.component.html',
  styleUrl: './stats-page.component.scss'
})
export class StatsPageComponent {
  @Input() characterImage: string = '';
  vie: number = BASE_STATS;
  max: number = UPGRADED_STATS;
  speed: number = BASE_STATS;
  attackDice: string = 'assets/dice/dice6.png';
  defenseDice: string = 'assets/dice/dice6.png';
  attack: number = BASE_STATS;
  defense: number = BASE_STATS;

  toggleVie(index: number) {
    if (this.vie < 6) {
      this.vie = Math.min(6, this.vie + 2);  
      if (this.vie === 6) {
        this.speed = 4; 
      }
    }
  }
  toggleSpeed(index: number) {
    if (this.speed < 6) {
      this.speed = Math.min(6, this.speed + 2);
      if (this.speed === 6) {
        this.vie = 4; 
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
