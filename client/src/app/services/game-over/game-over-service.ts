import { Injectable } from '@angular/core';
import { ActiveGameEvents } from '@common/gateway-events';
import { SocketService } from '@app/services/socket/socket.service';
import { BehaviorSubject } from 'rxjs';
import { CombatUpdate, Player } from '@common/interfaces';
import { MatSnackBarRef, TextOnlySnackBar } from '@angular/material/snack-bar';
import { AlertService } from '@app/services/alert/alert.service';
import { MOCK_PLAYERS } from '@common/constants.spec';
import { CombatResults } from '@common/enums';

@Injectable({
    providedIn: 'root',
})
export class GameOverService {
    private _gameOverSubject = new BehaviorSubject<ActiveGameEvents | undefined>(undefined);
    private _winnerSubject = new BehaviorSubject<Player | undefined>(undefined);

    constructor(
        private socketService: SocketService,
        private alertService: AlertService,
    ) {
        this.listenForNoMorePlayers();
        this.listenForWinner();
    }

    getGameOverStatus() {
        return this._gameOverSubject.asObservable();
    }

    getWinner() {
        return this._winnerSubject.asObservable();
    }

    handleGameOver(isGameOver: ActiveGameEvents | undefined, winner: Player | undefined, currentPlayer: Player) {
        if (isGameOver === ActiveGameEvents.NoMorePlayers) {
            this.resetGameOverState();
            this.socketService.disconnect();
            setTimeout(() => {
                this.alertService.alert('Vous avez été déconnecté, vous étiez le dernier joueur!');
            }, 1);
        }
        
        if (isGameOver === ActiveGameEvents.GameOver && winner?.victories) {
            if (winner?.victories >=3 ) {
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
    }

    private resetGameOverState() {
        this._gameOverSubject.next(undefined);
        this._winnerSubject.next(undefined);
    }

    private listenForNoMorePlayers() {
        this.socketService.on<{ player: Player }>(ActiveGameEvents.NoMorePlayers, () => {
            this._gameOverSubject.next(ActiveGameEvents.NoMorePlayers);
        });
    }

    private listenForWinner() {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            if (data.message === CombatResults.ATTACK_DEFEATED) {
                const winner = data.gameState?.players[0];
                this._winnerSubject.next(winner);
            }
        });
    }
}
