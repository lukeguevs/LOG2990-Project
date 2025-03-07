import { Injectable, OnDestroy } from '@angular/core';
import { Player } from '@common/interfaces';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { PlayerService } from './player.service';
import { TimeService } from './time.service';

@Injectable({
    providedIn: 'root',
})
export class TurnService implements OnDestroy {
    private playersSubject = new BehaviorSubject<Player[]>([]);
    public players$ = this.playersSubject.asObservable();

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
            this.playersSubject.next(players);
            this.currentTurnIndex = 0;
            this.currentTurnSubject.next(players[this.currentTurnIndex]);
        });
    }

    private updateCurrentTurn() {
        const players = this.playersSubject.getValue();
        if (players.length > 0) {
            this.currentTurnSubject.next(players[this.currentTurnIndex]);
        }
    }

    nextTurn() {
        const players = this.playersSubject.getValue();
        if (players.length === 0) return;

        this.currentTurnIndex = (this.currentTurnIndex + 1) % players.length;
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

    playerQuit(playerId: string) {
        let players = this.playersSubject.value;
        players = players.filter(player => player.id !== playerId);
        this.playersSubject.next(players);
    
        if (players.length > 0) {
            if (players[this.currentTurnIndex].id === playerId) {
                this.currentTurnIndex = (this.currentTurnIndex + 1) % players.length;
            }
            this.updateCurrentTurn();
        } else {
        this.currentTurnSubject.next(null);
        }
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
