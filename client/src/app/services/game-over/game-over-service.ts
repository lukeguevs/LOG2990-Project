import { Injectable } from '@angular/core';
import { ActiveGameEvents } from '@common/gateway-events';
import { SocketService } from '@app/services/socket/socket.service';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { CombatUpdate, NoMorePlayerPayload, Player } from '@common/interfaces';
import { AlertService } from '@app/services/alert/alert.service';
import { CombatResults, GameModes } from '@common/enums';
import { TurnService } from '@app/services/turn/turn-service';
import { LONGER_SNACKBAR_TIME, SNACKBAR_TIME, WINNING_CONDITION } from '@common/constants';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
@Injectable({
    providedIn: 'root',
})
export class GameOverService {
    private _isVictory: boolean = false;
    private _gameOverSubject = new BehaviorSubject<ActiveGameEvents | undefined>(undefined);
    private _winnerSubject = new BehaviorSubject<Player | undefined>(undefined);
    private _destroy$ = new Subject<void>();

    constructor(
        private socketService: SocketService,
        private alertService: AlertService,
        private turnService: TurnService,
        private activeGridService: ActiveGridService,
        private gameModeService: GameModeService,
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

    handleGameOver(isGameOver: ActiveGameEvents | undefined, winner: Player | undefined, currentPlayer: Player) {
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
                    setTimeout(() => {
                        this.alertService.announceWinner('VOUS AVEZ GAGNÉ!!!');
                    }, SNACKBAR_TIME);
                } else {
                    setTimeout(() => {
                        this.alertService.announceWinner(`Partie terminée, le gagnant est: ${winner.name}!`);
                    }, SNACKBAR_TIME);
                }
                this.activeGridService.deselectPlayer();
                this.turnService.freezeTurn();
                setTimeout(() => {
                    this.socketService.disconnect();
                    this.resetGameOverState();
                    this._isVictory = false;
                }, LONGER_SNACKBAR_TIME);
            }
            return;
        }
    }

    turnOffListeners() {
        this.socketService.off(ActiveGameEvents.CombatUpdate);
        this.socketService.off(ActiveGameEvents.NoMorePlayers);
        this._destroy$.next();
        this._destroy$.complete();
    }

    private resetGameOverState() {
        this._gameOverSubject.next(undefined);
        this._winnerSubject.next(undefined);
    }

    private listenForNoMorePlayers() {
        this.socketService.on<NoMorePlayerPayload>(ActiveGameEvents.NoMorePlayers, () => {
            this._gameOverSubject.next(ActiveGameEvents.NoMorePlayers);
        });
    }

    private listenForWinner() {
        if (this.gameModeService.gameMode === GameModes.CLASSIC) {
            this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
                if (data.message === CombatResults.ATTACK_DEFEATED) {
                    const winner = data.gameState?.players[0];
                    this._winnerSubject.next(winner);
                    this._gameOverSubject.next(ActiveGameEvents.CombatUpdate);
                }
            });
        } else {
            this.gameModeService.winningTeamSubject.pipe(takeUntil(this._destroy$)).subscribe((team) => {
                if (team.length !== 0) {
                    if (team.some((player) => player.id === this.turnService.playerId)) {
                        this.alertService.announceWinner('VOUS AVEZ GAGNÉ!!!');
                    } else {
                        const winners = team.map((player) => player.name).join(', ');
                        this.alertService.announceWinner(`Les gagnants sont: ${winners}`);
                    }
                    this.turnService.removeListeners();
                    this.activeGridService.deselectPlayer();
                    this.turnService.freezeTurn();
                    setTimeout(() => {
                        this.socketService.disconnect();
                        this.resetGameOverState();
                        this._isVictory = false;
                    }, LONGER_SNACKBAR_TIME);
                }
            });
        }
    }
}
