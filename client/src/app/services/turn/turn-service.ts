import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ActiveGameEvents } from '@common/gateway-events';
import { Player } from '@common/interfaces';
import { TimerEvents } from '@common/gateway-events';
import { SocketService } from '../socket/socket.service';
import { PlayerService } from '@app/services/player/player.service';

@Injectable({
    providedIn: 'root',
})
export class TurnService {
    private currentTurn$ = new BehaviorSubject<Player | null>(null);

    constructor(
        private socketService: SocketService,
        private playerService: PlayerService,
    ) {
        this.setupTurnListener();
        this.setupTimerListener();
    }

    private setupTurnListener() {
        this.socketService.on<{ player: Player }>(ActiveGameEvents.TurnUpdate, (data) => {
            this.currentTurn$.next(data.player);
        });
    }

    private setupTimerListener() {
        this.socketService.on<{ roomId: string }>(TimerEvents.TimerEnd, () => {
            if (this.isMyTurn()) {
                this.nextTurn();
            }
        });
    }

    getCurrentTurn(): Observable<Player | null> {
        return this.currentTurn$.asObservable();
    }

    isMyTurn(): boolean {
        return this.currentTurn$.value?.id === this.playerService.player?.id;
    }

    nextTurn() {
        const roomId = this.playerService.roomId;
        if (roomId && this.isMyTurn()) {
            this.socketService.sendMessage(ActiveGameEvents.NextTurn, { roomId: roomId });
        }
    }
}
