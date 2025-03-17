import { Injectable } from '@angular/core';
import { ActiveGameEvents } from '@common/gateway-events';
import { SocketService } from '@app/services/socket/socket.service';
import { BehaviorSubject } from 'rxjs';
import { CombatUpdate, Player } from '@common/interfaces';
import { MatSnackBarRef, TextOnlySnackBar } from '@angular/material/snack-bar';
import { AlertService } from '@app/services/alert/alert.service';
import { MOCK_PLAYERS } from '@common/constants.spec';

@Injectable({
    providedIn: 'root',
})
export class GameOverService {
    private gameOverSubject = new BehaviorSubject<ActiveGameEvents | undefined>(undefined);
    private winnerSubject = new BehaviorSubject<Player | undefined>(undefined);

    constructor(
        private socketService: SocketService,
        private alertService: AlertService,
    ) {
        this.listenForNoMorePlayers();
        this.listenForWinner();
    }

    getGameOverStatus() {
        return this.gameOverSubject.asObservable();
    }

    getWinner() {
        return this.winnerSubject.asObservable();
    }

    handleGameOver(isGameOver: ActiveGameEvents | undefined, winner: Player | undefined, currentPlayer: Player) {
        if (isGameOver === ActiveGameEvents.NoMorePlayers) {
            this.resetGameOverState();
            this.socketService.disconnect();
            setTimeout(() => {
                this.alertService.alert('Vous avez été déconnecté, vous étiez le dernier joueur!');
            }, 1);
        } else if (isGameOver === ActiveGameEvents.GameOver && winner) {
            let snackBarRef: MatSnackBarRef<TextOnlySnackBar>;
            if (currentPlayer.id === winner.id) {
                snackBarRef = this.alertService.announceWinner('VOUS AVEZ GAGNÉ!!!');
            } else {
                snackBarRef = this.alertService.announceWinner(`Partie terminée, le gagnant est: ${winner.name}!`);
            }

            snackBarRef.afterDismissed().subscribe(() => {
                this.resetGameOverState();
                this.socketService.disconnect();
            });
        }
    }

    private resetGameOverState() {
        this.gameOverSubject.next(undefined);
        this.winnerSubject.next(undefined);
    }

    private listenForNoMorePlayers() {
        this.socketService.on<{ player: Player }>(ActiveGameEvents.NoMorePlayers, () => {
            this.gameOverSubject.next(ActiveGameEvents.NoMorePlayers);
        });
    }

    private listenForWinner() {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            
        });
    }
}
