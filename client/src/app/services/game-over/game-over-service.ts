import { Injectable } from '@angular/core';
import { ActiveGameEvents } from '@common/gateway-events';
import { SocketService } from '@app/services/socket/socket.service';
import { BehaviorSubject } from 'rxjs';
import { Player } from '@common/interfaces';

@Injectable({
    providedIn: 'root',
})
export class GameOverService {
    private gameOverSubject = new BehaviorSubject<boolean>(false);
    private winnerSubject = new BehaviorSubject<Player | null>(null);

    constructor(private socketService: SocketService) {
        this.listenForNoMorePlayers();
    }

    getGameOverStatus() {
        return this.gameOverSubject.asObservable();
    }

    getWinner() {
        return this.winnerSubject.asObservable();
    }

    resetGameOverState() {
        this.gameOverSubject.next(false);
        this.winnerSubject.next(null);
    }

    private listenForNoMorePlayers() {
        this.socketService.on<{ player: Player }>(ActiveGameEvents.NoMorePlayers, (data) => {
            this.gameOverSubject.next(true);
            this.winnerSubject.next(data.player);
        });
    }
}
