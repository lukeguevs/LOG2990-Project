import { EventEmitter, Injectable, OnDestroy } from '@angular/core';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TimeService } from '@app/services/time/time.service';
import { TURN_DELAY, TURN_TIME } from '@common/constants';
import { ActiveGameEvents, TimerEvents } from '@common/gateway-events';
import { GameDisconnect, Player, TimerEndPayload, TurnUpdate } from '@common/interfaces';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class TurnService implements OnDestroy {
    private quittingPlayerId$ = new BehaviorSubject<string | undefined>(undefined);
    private currentTurn$ = new BehaviorSubject<Player | undefined>(undefined);
    private blockPlaying$ = new BehaviorSubject<boolean>(false);
    private currentTimerSubscription: Subscription;
    private isTurn: boolean = false;
    onNewTurn = new EventEmitter<void>(); 

    constructor(
        private socketService: SocketService,
        private playerService: PlayerService,
        private alertService: AlertService,
        private timeService: TimeService,
    ) {}

    get blockPlaying(): Observable<boolean> {
        return this.blockPlaying$.asObservable();
    }

    init() {
        this.setupTurnListener();
        this.setupTimerListener();
        this.timeService.init();
    }

    ngOnDestroy() {
        if (this.currentTimerSubscription) {
            this.currentTimerSubscription.unsubscribe();
        }
        this.removeListeners();
    }

    getQuittingPlayerId(): Observable<string | undefined> {
        return this.quittingPlayerId$.asObservable();
    }

    getCurrentTurn(): Observable<Player | undefined> {
        return this.currentTurn$.asObservable();
    }

    getPlayer() {
        return this.playerService.player;
    }

    isMyTurn(): boolean {
        return this.currentTurn$.value?.id === this.playerService.player.id;
    }

    freezeTurn() {
        this.timeService.stopTimer();
    }

    alert(message: string) {
        this.alertService.alert(message);
    }

    nextTurn() {
        const roomId = this.playerService.roomId;
        if (roomId && this.isMyTurn()) {
            this.socketService.sendMessage(ActiveGameEvents.NextTurn, { roomId });
        }
    }

    private setupTurnListener() {
        this.socketService.on<TurnUpdate>(ActiveGameEvents.TurnUpdate, (data) => {
            if (this.currentTurn$.value?.id !== data.player.id) {
                this.currentTurn$.next(undefined);
                this.blockPlaying$.next(true);
                this.alertService.notify(`C'est le tour de ${data.player.name}!`);
                this.timeService.resetTimer(TURN_DELAY);
                this.isTurn = false;

                this.currentTimerSubscription = this.timeService.getTimeObservable().subscribe((timeLeft) => {
                    if (timeLeft === 0 && this.isTurn) {
                        this.onNewTurn.emit();
                        if (this.currentTimerSubscription) {
                            this.currentTimerSubscription.unsubscribe();
                        }
                        this.currentTurn$.next(data.player);
                        this.blockPlaying$.next(false);
                        this.timeService.resetTimer(TURN_TIME);
                    }
                    this.isTurn = true;
                });
            }
        });

        this.socketService.on<GameDisconnect>(ActiveGameEvents.PlayerDisconnect, (data) => {
            this.quittingPlayerId$.next(data.playerId);
        });
    }

    private setupTimerListener() {
        this.socketService.on<TimerEndPayload>(TimerEvents.TimerEnd, (data) => {
            if (this.isMyTurn() && data.turnEnd) {
                this.nextTurn();
            }
        });
    }

    private removeListeners() {
        this.socketService.off(TimerEvents.TimerEnd);
        this.socketService.off(ActiveGameEvents.PlayerDisconnect);
        this.socketService.off(ActiveGameEvents.TurnUpdate);
    }
}
