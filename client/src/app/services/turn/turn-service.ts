import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ActiveGameEvents, TimerEvents } from '@common/gateway-events';
import { Player, TimerEndPayload } from '@common/interfaces';
import { SocketService } from '@app/services/socket/socket.service';
import { PlayerService } from '@app/services/player/player.service';
import { AlertService } from '@app/services/alert/alert.service';
import { TimeService } from '../time/time.service';
import { TURN_DELAY, TURN_TIME } from '@common/constants';

@Injectable({
    providedIn: 'root',
})
export class TurnService {
    private currentTurn$ = new BehaviorSubject<Player | null>(null);
    private blockPlaying$ = new BehaviorSubject<boolean>(false);
    constructor(
        private socketService: SocketService,
        private playerService: PlayerService,
        private alertService: AlertService,
        private timeService: TimeService,
    ) {
        this.setupTurnListener();
        this.setupTimerListener();
    }

    get blockPlaying(): Observable<boolean> {
        return this.blockPlaying$.asObservable();
    }

    getCurrentTurn(): Observable<Player | null> {
        return this.currentTurn$.asObservable();
    }

    getPlayer() {
        return this.playerService.player;
    }

    isMyTurn(): boolean {
        return this.currentTurn$.value?.id === this.playerService.player?.id;
    }

    nextTurn() {
        const roomId = this.playerService.roomId;
        if (roomId && this.isMyTurn()) {
            this.socketService.sendMessage(ActiveGameEvents.NextTurn, { roomId });
        }
    }

    private setupTurnListener() {
        this.socketService.on<{ player: Player }>(ActiveGameEvents.TurnUpdate, (data) => {
            this.currentTurn$.next(null);
            this.blockPlaying$.next(true);
            this.alertService.notify(`C'est le tour de ${data.player.name}!`);
            this.timeService.resetTimer(TURN_DELAY);
            
            const delaySubscription = this.timeService.getTimeObservable().subscribe((timeLeft) => {
                if (timeLeft === 0) {
                    delaySubscription.unsubscribe();
                    this.currentTurn$.next(data.player);
                    this.blockPlaying$.next(false);
                    this.timeService.resetTimer(TURN_TIME);
                }
            });
        });
    }

    private setupTimerListener() {
        this.socketService.on<TimerEndPayload>(TimerEvents.TimerEnd, (data) => {
            if (this.isMyTurn() && data.turnEnd) {
                this.nextTurn();
            }
        });
    }
}
