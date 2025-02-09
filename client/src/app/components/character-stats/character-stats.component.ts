import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
const BASE_STATS = 4;
const UPGRADED_STATS = 6;
const BOOST = 2;

@Component({
  selector: 'app-character-stats',
  imports:[CommonModule],
  templateUrl: './character-stats.component.html',
  styleUrls: ['./character-stats.component.scss']
})
export class CharacterStatsComponent {
  life: number = BASE_STATS;
  speed: number = BASE_STATS;
  attack: number = BASE_STATS;
  defense: number = BASE_STATS;
  max: number = UPGRADED_STATS;

  diceArray(statValue: number): number[] {
    return Array.from({ length: statValue }, (_, i) => i + 1);
  }

  getDiceFace(face: number): string {
    return `assets/dice_faces/dice${face}.png`;
  }

  toggleStatLS(statType: 'life' | 'speed') {
    const currentStat = this[statType];
    const oppositeStat = statType === 'life' ? 'speed' : 'life';

    if (currentStat < UPGRADED_STATS) {
      this[statType] = Math.min(UPGRADED_STATS, currentStat + BOOST);

      if (this[statType] === UPGRADED_STATS) {
        this[oppositeStat] = BASE_STATS;
      }
    }
  }

  toggleStatAD(statType: 'attack' | 'defense') {
    const currentStat = this[statType];
    const oppositeStat = statType === 'attack' ? 'defense' : 'attack';

    if (currentStat < UPGRADED_STATS) {
      this[statType] = Math.min(UPGRADED_STATS, currentStat + BOOST);

      if (this[statType] === UPGRADED_STATS) {
        this[oppositeStat] = BASE_STATS;
      }
    }

  }

}
