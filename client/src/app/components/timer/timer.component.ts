import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { TimeService } from '@app/services/time.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-timer',
    standalone: true,
    templateUrl: './timer.component.html',
    styleUrls: ['./timer.component.scss'],
    imports: [CommonModule],
})
export class TimerComponent implements OnInit, OnDestroy {
    time: number | string = '--';
    private timerSubscription?: Subscription;

    constructor(private timeService: TimeService) {}

    ngOnInit() {
        this.timerSubscription = this.timeService.getTimeObservable().subscribe((time) => {   
        });
    }

    startTimer() {
        this.timeService.startTimer();
    }

    stopTimer() {
        this.timeService.stopTimer();
    }

    isLowTime(): boolean {
        return typeof this.time === 'number' && this.time <= 5;
    }

    ngOnDestroy() {
        this.timerSubscription?.unsubscribe();
    }
}
