import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { PlayerService } from '@app/services/player.service';
import { BASE_STAT, BOOST, MAX_STAT, StatsType } from '@common/constants';
import { Stats } from '@common/interfaces';

@Component({
    selector: 'app-character-stats',
    imports: [CommonModule],
    templateUrl: './character-stats.component.html',
    styleUrls: ['./character-stats.component.scss'],
    standalone: true,
})
export class CharacterStatsComponent {
    @Output() isValidChange = new EventEmitter<boolean>();

    protected readonly statsType = StatsType;
    private _stats: Stats = { life: BASE_STAT, speed: BASE_STAT, attack: BASE_STAT, defense: BASE_STAT };
    private max: number = MAX_STAT;
    private isValid: boolean = false;

    constructor(private playerService: PlayerService) {
        this.playerService.player.stats = this.stats;
    }
    get stats(): Stats {
        return this._stats;
    }
    set stats(stats: Stats) {
        this._stats = stats;
    }
    canValidate(): boolean {
        return this.isLifeOrSpeedMax() && this.isAttackOrDefenseMax();
    }

    toggleStat(statType: StatsType.LIFE | StatsType.SPEED | StatsType.ATTACK | StatsType.DEFENSE) {
        let oppositeStat: StatsType;

        if (statType === StatsType.LIFE || statType === StatsType.SPEED) {
            oppositeStat = statType === StatsType.LIFE ? StatsType.SPEED : StatsType.LIFE;
        } else {
            oppositeStat = statType === StatsType.ATTACK ? StatsType.DEFENSE : StatsType.ATTACK;
        }

        this.boostStat(this.stats[statType], oppositeStat, statType);
        this.updateValidationAndPlayerService();
    }

    private isLifeOrSpeedMax(): boolean {
        return [this.stats.life, this.stats.speed].includes(this.max);
    }

    private isAttackOrDefenseMax(): boolean {
        return [this.stats.attack, this.stats.defense].includes(this.max);
    }

    private boostStat(currentStat: number, oppositeStat: keyof Stats, statType: keyof Stats) {
        if (currentStat < MAX_STAT) {
            this.stats[statType] = Math.min(MAX_STAT, currentStat + BOOST);

            if (this.stats[statType] === MAX_STAT) {
                this.stats[oppositeStat] = BASE_STAT;
            }
        }
    }

    private updateValidationAndPlayerService() {
        this.isValid = this.canValidate();
        this.isValidChange.emit(this.isValid);
        this.playerService.player.stats = this.stats;
    }
}
