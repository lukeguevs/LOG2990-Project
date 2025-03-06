import { Injectable } from '@angular/core';
import { PlayerService } from '@app/services/player.service';
import { SocketService } from '@app/services/socket.service';
import { GameRoomEvents } from '@common/gateway-events';
import { BehaviorSubject, Observable } from 'rxjs';
import { AlertService } from './alert.service';
import { TURN_TIME } from '@common/constants';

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
            this.socketService.sendMessage(GameRoomEvents.StartTimer, { roomId, startValue });
        }
    }

    stopTimer() {
        const roomId = this.playerService.roomId;
        if (roomId) {
            this.socketService.sendMessage(GameRoomEvents.StopTimer, { roomId });
        }
    }

    getTimeObservable(): Observable<number | string> {
        return this.time$.asObservable();
    }

    private setupListeners() {
        this.socketService.on<{ roomId: string; timeLeft: number }>(GameRoomEvents.TimerUpdate, (data) => {
            this.time$.next(data.timeLeft);
        });

        this.socketService.on<{ roomId: string; message: string }>(GameRoomEvents.TimerEnd, (data) => {
            this.alertService.alert(data.message);
        });
    }
}
