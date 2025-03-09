import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Server } from 'socket.io';
import { TimerEvents } from '@common/gateway-events';
import { TURN_TIME } from '@common/constants';
import { Timers } from '@app/services/time/timer-interface';

@Injectable()
export class TimerService implements OnModuleDestroy {
    private timers = new Map<string, Timers>();
    private readonly tick = 1000;

    startTimer(roomId: string, server: Server, startValue: number = TURN_TIME) {
        if (this.timers.has(roomId)) return;

        let counter = startValue;
        const interval = setInterval(() => {
            counter--;
            server.to(roomId).emit(TimerEvents.TimerUpdate, { roomId, timeLeft: counter });

            if (counter === 0) {
                clearInterval(interval);
                this.timers.delete(roomId);
                setTimeout(() => {
                    server.to(roomId).emit(TimerEvents.TimerEnd, { roomId, message: 'Temps écoulé!' });
                }, this.tick);
            }
        }, this.tick);

        this.timers.set(roomId, { counter, interval });
    }

    resetTimer(roomId: string, server: Server, startValue: number = TURN_TIME) {
        if (this.timers.has(roomId)) {
            const existingTimer = this.timers.get(roomId);
            clearInterval(existingTimer.interval);
            this.timers.delete(roomId); 
        }
        this.startTimer(roomId, server, startValue);
    }

    

    
    stopTimer(roomId: string) {
        const timer = this.timers.get(roomId);
        if (timer) {
            clearInterval(timer.interval);
            this.timers.delete(roomId);
        }
    }

    onModuleDestroy() {
        this.timers.forEach((timer) => clearInterval(timer.interval));
        this.timers.clear();
    }
}
