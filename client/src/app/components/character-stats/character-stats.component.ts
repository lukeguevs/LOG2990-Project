import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
export const BASE_STATS = 4;
export const UPGRADED_STATS = 6;
export const BOOST = 2;

@Component({
    selector: 'app-character-stats',
    imports: [CommonModule],
    templateUrl: './character-stats.component.html',
    styleUrls: ['./character-stats.component.scss'],
    standalone: true,
})
export class CharacterStatsComponent {
    @Output() isValidChange = new EventEmitter<boolean>();

    isValid: boolean = false;
    life: number = BASE_STATS;
    speed: number = BASE_STATS;
    attack: number = BASE_STATS;
    defense: number = BASE_STATS;
    max: number = UPGRADED_STATS;

    canValidate(): boolean {
        return (this.life === this.max || this.speed === this.max) && (this.attack === this.max || this.defense === this.max);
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

        this.isValid = this.canValidate();
        this.isValidChange.emit(this.isValid);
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

        this.isValid = this.canValidate();
        this.isValidChange.emit(this.isValid);
    }
}
