import { Injectable, OnDestroy } from '@angular/core';
import { Player } from '@common/interfaces';
import { BehaviorSubject, Observable, Subject, takeUntil } from 'rxjs';
import { TimeService } from '@app/services/time/time.service';
import { PlayerService } from '@app/services/player/player.service';

@Injectable({
    providedIn: 'root',
})
export class TurnService implements OnDestroy {
    players$: Observable<Player[] | null>;
    currentTurn$: Observable<Player | null>;
    private _currentTurnIndex: number = 0;
    private _currentTurnSubject = new BehaviorSubject<Player | null>(null);
    private _playersSubject = new BehaviorSubject<Player[]>([]);

    private destroy$ = new Subject<void>();

    constructor(
        private timeService: TimeService,
        private playerService: PlayerService,
    ) {
        this.currentTurn$ = this._currentTurnSubject.asObservable();
        this.players$ = this._playersSubject.asObservable();

        this.listenToTimer();
    }

    initializeOrder() {
        this.playerService.getPlayers().subscribe((players) => {
            this._playersSubject.next(players);
            this._currentTurnIndex = 0;
            this._currentTurnSubject.next(players[this._currentTurnIndex]);
        });
    }

    nextTurn() {
        const players = this._playersSubject.getValue();
        if (players.length === 0) return;

        this._currentTurnIndex = (this._currentTurnIndex + 1) % players.length;
        this.updateCurrentTurn();
        this.timeService.startTimer();
    }
    playerQuit(playerId: string) {
        let players = this._playersSubject.value;
        players = players.filter((player) => player.id !== playerId);
        this._playersSubject.next(players);

        if (players.length > 0) {
            if (players[this._currentTurnIndex].id === playerId) {
                this._currentTurnIndex = (this._currentTurnIndex + 1) % players.length;
            }
            this.updateCurrentTurn();
        } else {
            this._currentTurnSubject.next(null);
        }
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    private listenToTimer() {
        this.timeService
            .getTimeObservable()
            .pipe(takeUntil(this.destroy$))
            .subscribe((time) => {
                if (time === 0) {
                    this.nextTurn();
                }
            });
    }

    private updateCurrentTurn() {
        const players = this._playersSubject.getValue();
        if (players.length > 0) {
            this._currentTurnSubject.next(players[this._currentTurnIndex]);
        }
    }
}
