import { Component, OnDestroy, OnInit } from '@angular/core';
import { CombatService } from '@app/services/combat/combat.service';
import { PlayerService } from '@app/services/player/player.service';
import { TimeService } from '@app/services/time/time.service';
import { COMBAT_TURN_TIME } from '@common/constants';
import { Actions } from '@common/enums';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-combat-choice',
    standalone: true,
    templateUrl: './combat-choice.component.html',
    styleUrl: './combat-choice.component.scss',
})
export class CombatChoiceComponent implements OnInit, OnDestroy {
    private _isVisible: boolean = false;
    private _timeLeft: number = COMBAT_TURN_TIME;
    private _actionTaken: boolean = false;
    private _totalTime: number = COMBAT_TURN_TIME;
    private _timeSubscription!: Subscription;

    constructor(
        private timeService: TimeService,
        private combatService: CombatService,
        private playerService: PlayerService,
    ) {}

    ngOnInit(): void {
        console.log("WAAAAW");
        this.listenerStartCombat();
    }

    get isVisible(): boolean {
        return this._isVisible;
    }

    get timeLeftPercentage(): number {
        return (this._timeLeft / this._totalTime) * 100;
    }

    set isVisible(value: boolean) {
        this._isVisible = value;
    }

    listenerStartCombat() {
        this.combatService.choicePopUp.subscribe(() => {
            console.log('POP UP');
            this.startCombat();
        });
    }

    startCombat(): void {
        this._actionTaken = false;

        if (this._timeSubscription) {
            this._timeSubscription.unsubscribe();
        }
        this._timeSubscription = this.timeService.getCombatTimeObservable().subscribe((time) => {
            if (typeof time === 'number') {
                this._timeLeft = time;
                if (this._timeLeft <= 0 && !this._actionTaken) {
                    this.attack();
                }
            }
        });
        this.isVisible = true;
        this.timeService.startTimer(COMBAT_TURN_TIME, true);
    }

    attack(): void {
        if (!this._actionTaken) {
            this._actionTaken = true;
            this.timeService.stopTimer(true);
            this.combatService.sendCombatAction(this.playerService.roomId, this.playerService.player, Actions.ATTACK);
            this.isVisible = false;
        }
    }

    flee(): void {
        if (!this._actionTaken) {
            this._actionTaken = true;
            this.timeService.stopTimer(true);
            this.combatService.sendCombatAction(this.playerService.roomId, this.playerService.player, Actions.ESCAPE);
            this.isVisible = false;
        }
    }

    ngOnDestroy(): void {
        if (this._timeSubscription) {
            this._timeSubscription.unsubscribe();
        }
    }
}
