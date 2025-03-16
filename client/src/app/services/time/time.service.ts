import { Injectable, OnDestroy } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TURN_TIME, COMBAT_TURN_TIME } from '@common/constants';
import { TimerEvents } from '@common/gateway-events';
import { BehaviorSubject, Observable } from 'rxjs';

interface TimerUpdatePayload {
    roomId: string;
    timeLeft: number;
    isCombat: boolean;
}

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

    startTimer(startValue?: number, isCombat: boolean = false) {
        const roomId = this.playerService.roomId;
        if (roomId) {
            this.socketService.sendMessage(TimerEvents.StartTimer, {
                roomId,
                startValue: startValue ?? (isCombat ? COMBAT_TURN_TIME : TURN_TIME),
                isCombat
            });
        }
    }

    stopTimer(isCombat: boolean = false) {
        const roomId = this.playerService.roomId;
        if (roomId) {
            this.socketService.sendMessage(TimerEvents.StopTimer, { roomId, isCombat });
        }
    }

    resetTimer(time?: number, isCombat: boolean = false) {
        const roomId = this.playerService.roomId;
        if (roomId) {
            this.socketService.sendMessage(TimerEvents.ResetTimer, {
                roomId,
                startValue: time ?? (isCombat ? COMBAT_TURN_TIME : TURN_TIME),
                isCombat
            });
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
