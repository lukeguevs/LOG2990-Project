import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
export const BASE_STATS = 4;
export const UPGRADED_STATS = 6;
export const BOOST = 2;

@Component({
    selector: 'app-stats-page',
    imports: [CommonModule, RouterLink],
    standalone: true,
    templateUrl: './stats-page.component.html',
    styleUrl: './stats-page.component.scss',
})
export class StatsPageComponent {
    @Input() characterImage: string = 'assets/Avatar_GIF/Amber.gif';
    life: number = BASE_STATS;
    speed: number = BASE_STATS;
    attack: number = BASE_STATS;
    defense: number = BASE_STATS;
    max: number = UPGRADED_STATS;
    errorMessage: string = '';

    constructor(private router: Router) {}

    diceArray(statValue: number): number[] {
        return Array.from({ length: statValue }, (_, i) => i + 1);
    }

    getDiceFace(face: number): string {
        return `assets/dice_faces/dice${face}.png`;
    }

    canValidate(): boolean {
        return (this.life === this.max || this.speed === this.max) && (this.attack === this.max || this.defense === this.max);
    }

    validateStats() {
        if (!this.canValidate()) {
            this.errorMessage = 'Vous devez attribuer des points à au moins une statistique dans Vie/Rapidité et Attaque/Défense.';
        } else {
            this.errorMessage = '';
            this.router.navigate(['/loading']);
        }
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
