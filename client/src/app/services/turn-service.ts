import { Injectable, OnDestroy } from '@angular/core';
import { Player } from '@common/interfaces';
import { BehaviorSubject, Subject } from 'rxjs';


@Injectable({
    providedIn: 'root',
})
export class TurnService implements OnDestroy{
    private players: Player[];
    private currentTurnIndex: number = 0;
    private currentTurnSubject = new BehaviorSubject<Player | null>(null);
    public currentTurn$ = this.currentTurnSubject.asObservable();

    private destroy$ = new Subject<void>();

    constructor() {};

    initializeOrder(players: Player[]) {
        this.players = players;
        this.currentTurnIndex = 0;
        this.currentTurnSubject.next(this.players[this.currentTurnIndex]);
    }

    nextTurn() {
        if (this.players.length === 0) {
            return;
        }

        
    }

    ngOnDestroy(): void {
        
    }



}
