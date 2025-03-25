import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { AlertService } from '@app/services/alert/alert.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { SNACKBAR_TIME, WINNING_CONDITION } from '@common/constants';
import { CombatResults } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatUpdate, Grid, Player } from '@common/interfaces';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class GameOverService {
    private _isVictory: boolean = false;
    private _gameOverSubject = new BehaviorSubject<ActiveGameEvents | undefined>(undefined);
    private _winnerSubject = new BehaviorSubject<Player | undefined>(undefined);

    constructor(
        private router: Router,
        private socketService: SocketService,
        private alertService: AlertService,
        private turnService: TurnService,
        private activeGridService: ActiveGridService,
    ) {}

    init() {
        this.listenForNoMorePlayers();
        this.listenForWinner();
    }

    getGameOverStatus() {
        return this._gameOverSubject.asObservable();
    }

    getWinner() {
        return this._winnerSubject.asObservable();
    }

    handleGameOver(isGameOver: ActiveGameEvents | undefined, winner: Player | undefined, currentPlayer: Player, roomId: string, grid: Grid) {
        if (isGameOver === ActiveGameEvents.NoMorePlayers) {
            if (this._isVictory) return;
            this.resetGameOverState();
            this.socketService.disconnect();
            setTimeout(() => {
                this.alertService.alert('Vous avez été déconnecté, vous étiez le dernier joueur!');
            }, 1);
            return;
        }

        if (isGameOver === ActiveGameEvents.CombatUpdate && winner?.victories) {
            if (winner.victories >= WINNING_CONDITION) {
                this._isVictory = true;
                this.turnService.removeListeners();
                if (currentPlayer.id === winner.id) {
                    this.alertService.announceWinner('VOUS AVEZ GAGNÉ!!!');
                } else {
                    this.alertService.announceWinner(`Partie terminée, le gagnant est: ${winner.name}!`);
                }
                this.activeGridService.deselectPlayer();
                this.turnService.freezeTurn();
                setTimeout(() => {
                    this.socketService.sendMessage(ActiveGameEvents.FetchStats, {
                        roomId,
                        grid,
                    });
                    this.router.navigate(['/end']);
                    this.resetGameOverState();
                    this._isVictory = false;
                }, SNACKBAR_TIME);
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
