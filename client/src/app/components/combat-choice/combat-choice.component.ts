import { Component, OnDestroy } from '@angular/core';
import { TimeService } from '@app/services/time/time.service';
import { Subscription } from 'rxjs';


@Component({
    selector: 'app-combat-choice',
    standalone: true,
    templateUrl: './combat-choice.component.html',
    styleUrl: './combat-choice.component.scss',
})
export class CombatChoiceComponent implements OnDestroy {
    private _isVisible: boolean = false;
    private _timeLeft: number = 0;
    private _actionTaken: boolean = false;
    private _totalTime: number = 0;
    private _timeSubscription!: Subscription;

    constructor(private timeService: TimeService) {}

    get isVisible(): boolean {
        return this._isVisible;
    }

    get timeLeftPercentage(): number {
        return (this._timeLeft / this._totalTime) * 100;
    }

    set isVisible(value: boolean) {
        this._isVisible = value;
    }

    startCombat(seconds: number): void {
        this.isVisible = true;
        this._actionTaken = false;
        this._totalTime = seconds * 1000;
        this.timeService.startTimer(seconds * 10, true);

        this._timeSubscription = this.timeService.getTimeObservable().subscribe(time => {
            if (typeof time === 'number') {
                this._timeLeft = time * 100;
                if (this._timeLeft <= 0 && !this._actionTaken) {
                    this.attack();
                }
            }
        });
    }

    attack(): void {
        if (!this._actionTaken) {
            this._actionTaken = true;
            this.timeService.stopTimer(true);
            console.log("Attaque exécutée !");
            // this.isVisible = false;
        }
    }

    flee(): void {
        if (!this._actionTaken) {
            this._actionTaken = true;
            this.timeService.stopTimer(true);
            console.log("Fuite exécutée !");
            // this.isVisible = false;
        }
    }

    ngOnDestroy(): void {
        if (this._timeSubscription) {
            this._timeSubscription.unsubscribe();
        }
    }
}
