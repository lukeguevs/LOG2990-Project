import { Injectable } from '@angular/core';
import { ActiveGameEvents } from '@common/gateway-events';
import { SocketService } from '@app/services/socket/socket.service';
import { BehaviorSubject } from 'rxjs';
import { Player } from '@common/interfaces';
import { MatSnackBarRef, TextOnlySnackBar } from '@angular/material/snack-bar';
import { AlertService } from '../alert/alert.service';
@Injectable({
    providedIn: 'root',
})
export class GameOverService {
    private gameOverSubject = new BehaviorSubject<ActiveGameEvents | null>(null);
    private winnerSubject = new BehaviorSubject<Player | null>(null);

    constructor(
        private socketService: SocketService,
        private alertService: AlertService,
    ) {
        this.listenForNoMorePlayers();
    }

    getGameOverStatus() {
        return this.gameOverSubject.asObservable();
    }

    getWinner() {
        return this.winnerSubject.asObservable();
    }

    handleGameOver(
        isGameOver: ActiveGameEvents | null,
        winner: Player | null,
        currentPlayer: Player,
    ) {
        if (isGameOver === ActiveGameEvents.NoMorePlayers) {
            this.resetGameOverState();
            this.socketService.disconnect();
            setTimeout(() => { this.alertService.alert("Vous avez été déconnecté, vous étiez le dernier joueur!") },1);
        } else if (isGameOver && winner) {
            let snackBarRef: MatSnackBarRef<TextOnlySnackBar>;
            if (currentPlayer.id === winner.id) {
                snackBarRef = this.alertService.announceWinner('VOUS AVEZ GAGNÉ!!!');
            } else {
                snackBarRef = this.alertService.announceWinner(`Partie terminee, le gagnant est: ${winner.name}!`);
            }

            snackBarRef.afterDismissed().subscribe(() => {
                this.resetGameOverState();
                this.socketService.disconnect();
            });
        }
    }

    resetGameOverState() {
        this.gameOverSubject.next(null);
        this.winnerSubject.next(null);
    }

    private listenForNoMorePlayers() {
        this.socketService.on<{ player: Player }>(ActiveGameEvents.NoMorePlayers, (data) => {
            this.gameOverSubject.next(ActiveGameEvents.NoMorePlayers);
            this.winnerSubject.next(data.player);
        });
    }
}
