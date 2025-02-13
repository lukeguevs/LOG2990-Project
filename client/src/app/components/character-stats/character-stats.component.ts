import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { PlayerService } from '@app/services/player.service';
export const BASE_STATS = 4;
export const UPGRADED_STATS = 6;
export const BOOST = 2;

export interface Stats {
    life: number;
    speed: number;
    attack: number;
    defense: number;
}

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
    stats: Stats = { life: BASE_STATS, speed: BASE_STATS, attack: BASE_STATS, defense: BASE_STATS };
    max: number = UPGRADED_STATS;

    constructor(private playerService: PlayerService) {
        this.playerService.player.stats = this.stats;
    }

    canValidate(): boolean {
        return (this.stats.life === this.max || this.stats.speed === this.max) && (this.stats.attack === this.max || this.stats.defense === this.max);
    }

    toggleStatLS(statType: 'life' | 'speed') {
        const currentStat = this.stats[statType];
        const oppositeStat = statType === 'life' ? 'speed' : 'life';

        if (currentStat < UPGRADED_STATS) {
            this.stats[statType] = Math.min(UPGRADED_STATS, currentStat + BOOST);

            if (this.stats[statType] === UPGRADED_STATS) {
                this.stats[oppositeStat] = BASE_STATS;
            }
        }

        this.isValid = this.canValidate();
        this.isValidChange.emit(this.isValid);
        this.playerService.player.stats = this.stats;
    }

    toggleStatAD(statType: 'attack' | 'defense') {
        const currentStat = this.stats[statType];
        const oppositeStat = statType === 'attack' ? 'defense' : 'attack';

        if (currentStat < UPGRADED_STATS) {
            this.stats[statType] = Math.min(UPGRADED_STATS, currentStat + BOOST);

            if (this.stats[statType] === UPGRADED_STATS) {
                this.stats[oppositeStat] = BASE_STATS;
            }
        }

        this.isValid = this.canValidate();
        this.isValidChange.emit(this.isValid);
        this.playerService.player.stats = this.stats;
    }
}
