import { Component, OnDestroy } from '@angular/core';

@Component({
    selector: 'app-combat-choice',
    standalone:true,
    templateUrl: './combat-choice.component.html',
    styleUrl: './combat-choice.component.scss'
})
export class CombatChoiceComponent implements OnDestroy {
    private isVisible: boolean = false;
    private timeLeft: number = 0;
    private interval: any;
    private actionTaken: boolean = false;
    private totalTime: number = 0;

    get visible(): boolean {
        return this.isVisible;
    }
    
    set visible(value: boolean) {
      this.isVisible = value;
  }
    get timeLeftPercentage(): number {
        return (this.timeLeft / this.totalTime) * 100;
    }

    startCombat(seconds: number): void {
        this.isVisible = true;
        this.actionTaken = false;
        this.totalTime = seconds * 1000;
        this.timeLeft = this.totalTime;
        this.startCountdown();
    }

    private startCountdown(): void {
        this.interval = setInterval(() => {
            if (this.timeLeft > 0) {
                this.timeLeft -= 100;
            } else {
                this.executeAttack();
            }
        }, 100);
    }

    attack(): void {
        if (!this.actionTaken) {
            this.actionTaken = true;
            clearInterval(this.interval);
            console.log("Attaque exécutée !");
            this.isVisible = false;
        }
    }

    flee(): void {
        if (!this.actionTaken) {
            this.actionTaken = true;
            clearInterval(this.interval);
            console.log("Fuite exécutée !");
            this.isVisible = false;
        }
    }

    private executeAttack(): void {
        if (!this.actionTaken) {
            console.log("Temps écoulé, attaque automatique !");
            this.attack();
        }
    }

    ngOnDestroy(): void {
        clearInterval(this.interval);
    }
}
