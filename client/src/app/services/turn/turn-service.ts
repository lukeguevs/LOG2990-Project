import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ActiveGameEvents, TimerEvents } from '@common/gateway-events';
import { Player, TimerEndPayload } from '@common/interfaces';
import { SocketService } from '@app/services/socket/socket.service';
import { PlayerService } from '@app/services/player/player.service';
import { AlertService } from '@app/services/alert/alert.service';

@Injectable({
    providedIn: 'root',
})
export class TurnService {
    private currentTurn$ = new BehaviorSubject<Player | null>(null);
    private _blockPlaying: boolean = false;

    constructor(
        private socketService: SocketService,
        private playerService: PlayerService,
        private alertService: AlertService,
    ) {
        this.setupTurnListener();
        this.setupTimerListener();
    }

    getCurrentTurn(): Observable<Player | null> {
        return this.currentTurn$.asObservable();
    }

    get blockPlaying() {
        return this._blockPlaying;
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
            this.currentTurn$.next(data.player);
            this._blockPlaying = true;
            let snackBarRef = this.alertService.notify(`C'est le tour de ${data.player.name}!`);
            snackBarRef.afterDismissed().subscribe(() => {
                this.currentTurn$.next(data.player);
                this._blockPlaying = false;
            });

        });
    }

    private setupTimerListener() {
        this.socketService.on<TimerEndPayload>(TimerEvents.TimerEnd, (data) => {
            if (this.isMyTurn()) {
                this.alertService.alert(data.message);
                this.nextTurn();
            }
        });
    }
}
