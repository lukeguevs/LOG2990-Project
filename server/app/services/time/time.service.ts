import { Injectable, OnModuleDestroy, Inject, forwardRef } from '@nestjs/common';
import { Server } from 'socket.io';
import { GameRoomEvents } from '@common/gateway-events';

@Injectable()
export class TimerService implements OnModuleDestroy {
    private timers = new Map<string, { counter: number; interval: NodeJS.Timeout }>();
    private readonly tick = 1000;
    private server: Server;

    setServer(server: Server) {
        this.server = server;
    }
    startTimer(roomId: string, startValue: number = 30) {
        if (this.timers.has(roomId)) return;

        let counter = startValue;
        const interval = setInterval(() => {
            counter--;
            this.server.to(roomId).emit(GameRoomEvents.TimerUpdate, { roomId, timeLeft: counter });

            if (counter === 0) {
                clearInterval(interval);
                this.timers.delete(roomId);
                this.server.to(roomId).emit(GameRoomEvents.TimerEnd, { roomId, message: 'Temps écoulé!' });
            }
        }, this.tick);

        this.timers.set(roomId, { counter, interval });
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
