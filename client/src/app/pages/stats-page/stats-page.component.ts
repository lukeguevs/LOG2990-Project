import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Avatar, avatars } from '@common/avatar';
import {AvatarIconComponent} from '@app/components/avatar-icon/avatar-icon.component';
export const BASE_STATS = 4;
export const UPGRADED_STATS = 6;
export const BOOST = 2;

@Component({
    selector: 'app-stats-page',
    imports: [CommonModule, RouterLink, AvatarIconComponent],
    standalone: true,
    templateUrl: './stats-page.component.html',
    styleUrl: './stats-page.component.scss',
})
export class StatsPageComponent {
    @Input() selectedAvatar:Avatar = avatars[0];
    avatars: Avatar[] = avatars;
    isValid: boolean = false;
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
        if (this.isValid) {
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

        this.isValid = this.canValidate();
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
    }

    onAvatarSelected(avatar: Avatar) {
        this.selectedAvatar = avatar; 
    }
}
