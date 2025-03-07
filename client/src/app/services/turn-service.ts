import { Injectable, OnDestroy } from '@angular/core';
import { Player } from '@common/interfaces';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { PlayerService } from './player.service';
import { TimeService } from './time.service';

@Injectable({
    providedIn: 'root',
})
export class TurnService implements OnDestroy {
    private players: Player[] = [];
    private currentTurnIndex: number = 0;
    private currentTurnSubject = new BehaviorSubject<Player | null>(null);
    public currentTurn$ = this.currentTurnSubject.asObservable();

    private destroy$ = new Subject<void>();

    constructor(
        private timeService: TimeService,
        private playerService: PlayerService
    ) {
        this.listenToTimer();
    }

    initializeOrder() {
        this.playerService.getPlayers().subscribe(players => {
            this.players = players;
            this.currentTurnIndex = 0;
            this.currentTurnSubject.next(this.players[this.currentTurnIndex]);
        });
    }

    private updateCurrentTurn() {
        if (this.players.length > 0) {
            this.currentTurnSubject.next(this.players[this.currentTurnIndex]);
        }
    }

    private nextTurn() {
        if (this.players.length === 0) return;

        this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;
        this.updateCurrentTurn();
        this.timeService.startTimer();
    }

    private listenToTimer() {
        this.timeService.getTimeObservable()
            .pipe(takeUntil(this.destroy$))
            .subscribe(time => {
                if (time === 0) {
                    this.nextTurn();
                }
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}