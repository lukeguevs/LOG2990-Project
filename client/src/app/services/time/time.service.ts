import { Injectable } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TURN_TIME } from '@common/constants';
import { TimerEvents } from '@common/gateway-events';
import { TimerEndPayload, TimerUpdatePayload } from '@common/interfaces';
import { BehaviorSubject, Observable } from 'rxjs';
import { AlertService } from '@app/services/alert/alert.service';

@Injectable({
    providedIn: 'root',
})
export class TimeService {
    private time$ = new BehaviorSubject<number | string>('--');

    constructor(
        private socketService: SocketService,
        private playerService: PlayerService,
        private alertService: AlertService,
    ) {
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

    getTimeObservable(): Observable<number | string> {
        return this.time$.asObservable();
    }

    private setupListeners() {
        this.socketService.on<TimerUpdatePayload>(TimerEvents.TimerUpdate, (data) => {
            this.time$.next(data.timeLeft);
        });

        this.socketService.on<TimerEndPayload>(TimerEvents.TimerEnd, (data) => {
            this.alertService.alert(data.message);
        });
    }
}
