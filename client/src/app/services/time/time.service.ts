import { Injectable, OnDestroy } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TURN_TIME } from '@common/constants';
import { TimerEvents } from '@common/gateway-events';
import { TimerUpdatePayload } from '@common/interfaces';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class TimeService implements OnDestroy {
    private time$ = new BehaviorSubject<number | string>('--');

    constructor(
        private socketService: SocketService,
        private playerService: PlayerService,
    ) {}

    init() {
        this.setupListeners();
    }

    startTimer(startValue: number = TURN_TIME) {
        const roomId = this.playerService.roomId;
        if (roomId) {
            this.socketService.sendMessage(TimerEvents.StartTimer, { roomId, startValue });
        }
    }

    stopTimer() {
        const roomId = this.playerService.roomId;
        if (roomId) {
            this.socketService.sendMessage(TimerEvents.StopTimer, { roomId });
        }
    }

    resetTimer(time?: number) {
        const roomId = this.playerService.roomId;
        if (roomId) {
            this.socketService.sendMessage(TimerEvents.ResetTimer, { roomId, startValue: time });
        }
    }

    getTimeObservable(): Observable<number | string> {
        return this.time$.asObservable();
    }

    ngOnDestroy() {
        this.stopTimer();
        this.socketService.off(TimerEvents.TimerUpdate);
    }

    reset() {
        this.time$.next('--');
    }

    private setupListeners() {
        this.socketService.on<TimerUpdatePayload>(TimerEvents.TimerUpdate, (data) => {
            this.time$.next(data.timeLeft);
        });
    }
}
