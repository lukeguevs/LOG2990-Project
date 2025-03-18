import { Injectable } from '@angular/core';
import { ActiveGameEvents } from '@common/gateway-events';
import { SocketService } from '@app/services/socket/socket.service';
import { BehaviorSubject } from 'rxjs';
import { CombatUpdate, Player } from '@common/interfaces';
import { AlertService } from '@app/services/alert/alert.service';
import { CombatResults } from '@common/enums';
import { TimeService } from '../time/time.service';
// import { POPUP_LENGTH } from '@common/constants';

@Injectable({
    providedIn: 'root',
})
export class GameOverService {
    private _gameOverSubject = new BehaviorSubject<ActiveGameEvents | undefined>(undefined);
    private _winnerSubject = new BehaviorSubject<Player | undefined>(undefined);

    constructor(
        private socketService: SocketService,
        private alertService: AlertService,
        private timerService: TimeService,
    ) {}

    getGameOverStatus() {
        return this._gameOverSubject.asObservable();
    }

    setupListeners(){
        this.listenForNoMorePlayers();
        this.listenForWinner();
    }

    getWinner() {
        return this._winnerSubject.asObservable();
    }

    handleGameOver(isGameOver: ActiveGameEvents | undefined, winner: Player | undefined, currentPlayer: Player) {

        // if (isGameOver === ActiveGameEvents.NoMorePlayers) {

        //     this.resetGameOverState();
        //     this.socketService.disconnect();
        //     setTimeout(() => {
        //         this.alertService.alert('Vous avez été déconnecté, vous étiez le dernier joueur!');
        //     }, 1);
        //     return;
        // }

        if (isGameOver === ActiveGameEvents.CombatUpdate && winner?.victories) {
            if (winner.victories >= 3) {
                this.timerService.stopTimer(true);
                if (currentPlayer.id === winner.id) {
                    this.alertService.announceWinner('VOUS AVEZ GAGNÉ!!!');
                } else {
                    this.alertService.announceWinner(`Partie terminée, le gagnant est: ${winner.name}!`);
                }
                setTimeout(() => {
                    this.socketService.disconnect();
                    this.resetGameOverState();
                },10000);
            }
            return;
        }
    }

    turnOffListeners() {
        this.socketService.off(ActiveGameEvents.CombatUpdate);
        this.socketService.off(ActiveGameEvents.NoMorePlayers);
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
                this._gameOverSubject.next(ActiveGameEvents.CombatUpdate);
            }
        });
    }
}
