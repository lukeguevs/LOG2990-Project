import { Component, OnDestroy } from '@angular/core';
import { interval, Subscription } from 'rxjs';

@Component({
    selector: 'app-combat-choice',
    standalone: true,
    templateUrl: './combat-choice.component.html',
    styleUrl: './combat-choice.component.scss',
})
export class CombatChoiceComponent implements OnDestroy {
    private _isVisible: boolean = false;
    private _timeLeft: number = 0;
    private _interval: Subscription;
    private _actionTaken: boolean = false;
    private _totalTime: number = 0;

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
        this._isVisible = true;
        this._actionTaken = false;
        this._totalTime = seconds * 1000;
        this._timeLeft = this._totalTime;
        this.startCountdown();
    }

    ngOnDestroy(): void {
        this.stopInterval();
    }

    attack(): void {
        if (!this._actionTaken) {
            this._actionTaken = true;
            this.stopInterval();
            console.log("Attaque exécutée !");
            this._isVisible = false;
        }
    }

    flee(): void {
        if (!this._actionTaken) {
            this._actionTaken = true;
            this.stopInterval();
            console.log("Fuite exécutée !");
            this._isVisible = false;
        }
    }

    private startCountdown(): void {
        this._interval = interval(100).subscribe(() => {
            if (this._timeLeft > 0) {
                this._timeLeft -= 100;
            } else {
                this.executeAttack();
            }
        });
    }

    private executeAttack(): void {
        if (!this._actionTaken) {
            console.log("Temps écoulé, attaque automatique !");
            this.attack();
        }
    }

    private stopInterval(): void {
        if (this._interval) {
            this._interval.unsubscribe();
        }
    }
}
