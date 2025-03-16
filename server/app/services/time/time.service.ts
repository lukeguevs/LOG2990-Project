import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Server } from 'socket.io';
import { TimerEvents } from '@common/gateway-events';
import { TURN_TIME, COMBAT_TURN_TIME } from '@common/constants';
import { Timers } from '@app/services/time/timer-interface';
import { TimerInfo } from '@common/interfaces';

@Injectable()
export class TimerService implements OnModuleDestroy {
    protected timers = new Map<string, Timers>();
    protected tick = 1000;
    protected combatTick = 100;

    startTimer(info: TimerInfo, server: Server) {
        const { roomId, startValue = TURN_TIME, isCombat = false } = info;
        const tickRate = isCombat ? this.combatTick : this.tick;

        if (this.timers.has(roomId)) return;

        let counter = startValue;
        const interval = setInterval(() => {
            counter--;
            server.to(roomId).emit(TimerEvents.TimerUpdate, { roomId, timeLeft: counter, isCombat });

            if (counter === 0) {
                clearInterval(interval);
                this.timers.delete(roomId);
                const turnEnd = startValue === TURN_TIME;
                setTimeout(() => {
                    server.to(roomId).emit(TimerEvents.TimerEnd, { roomId, isCombat, turnEnd});
                }, tickRate);
            }
        }, tickRate);

        this.timers.set(roomId, { counter, interval });
    }

    resetTimer(info: TimerInfo, server: Server) {
        this.stopTimer(info);
        this.startTimer(info, server);
    }

    stopTimer(info: TimerInfo) {
        const { roomId } = info;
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
