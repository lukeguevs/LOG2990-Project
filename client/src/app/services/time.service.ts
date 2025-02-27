import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
export class TimeService {
    private timers = new Map<string, { interval: number; counter: number }>();
    private readonly tick = 1000;

    startTimer(roomId: string, startValue: number) {
       
        if (this.timers.has(roomId)) return;

        const timer = { counter: startValue, interval: 0 };

        timer.interval = window.setInterval(() => {
            if (timer.counter > 0) {
                timer.counter--;
            } else {
                this.stopTimer(roomId);
            }
        }, this.tick);

        this.timers.set(roomId, timer);
    }

    stopTimer(roomId: string) {
        const timer = this.timers.get(roomId);
        if (timer) {
            clearInterval(timer.interval); 
            this.timers.delete(roomId); 
        }
    }

    getTime(roomId: string): number | undefined {
        return this.timers.get(roomId)?.counter;
    }
}
