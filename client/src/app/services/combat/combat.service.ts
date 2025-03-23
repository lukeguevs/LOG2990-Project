import { EventEmitter, Injectable, Injector, OnDestroy } from '@angular/core';
import { ActionService } from '@app/services/action/action.service';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { SNACKBAR_TIME } from '@common/constants';
import { Actions, CombatResults } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatAction, CombatUpdate, GameDisconnect, Player, PlayerAction } from '@common/interfaces';
import { BehaviorSubject, firstValueFrom, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class CombatService implements OnDestroy {
    choicePopUp = new EventEmitter<void>();
    cancelEscapes = new EventEmitter<void>();
    escapeAttemptsUpdated = new EventEmitter<{ playerId: string }>();
    diceRoll = new EventEmitter<{ defenseRoll: number; attackRoll: number; attackingPlayerId: string; defendingPlayerId: string }>();
    private _combatInitiator: Player | undefined = undefined;
    private _attackedPlayer: Player | undefined = undefined;
    private _combatWinner = new BehaviorSubject<string | undefined>(undefined);
    private _combatUpdateData: CombatUpdate | undefined;
    private _gameRoomPlayers: Player[] | undefined;

    constructor(
        private playerService: PlayerService,
        private socketService: SocketService,
        private turnService: TurnService,
        private alertService: AlertService,
        private injector: Injector,
    ) {
        this.setupListeners();
    }

    get combatInitiator() {
        return this._combatInitiator;
    }
    get attackedPlayer() {
        return this._attackedPlayer;
    }

    private get actionService(): ActionService {
        return this.injector.get(ActionService);
    }

    set combatInitiator(combatInitiator: Player | undefined) {
        this._combatInitiator = combatInitiator;
    }
    set attackedPlayer(attackedPlayer: Player | undefined) {
        this._attackedPlayer = attackedPlayer;
    }

    updateEscapeAttempts(playerId: string | undefined) {
        if (playerId) {
            this.escapeAttemptsUpdated.emit({ playerId });
        }
    }

    getCombatWinner() {
        return this._combatWinner.asObservable();
    }

    sendCombatAction(roomId: string, player: Player, action: Actions.ATTACK | Actions.ESCAPE) {
        this.socketService.sendMessage(ActiveGameEvents.CombatAction, { playerId: player.id, action, roomId } as CombatAction);
    }

    sendCombatInit(roomId: string, player: Player, action: Actions) {
        const defender = this._attackedPlayer;
        this.socketService.sendMessage(ActiveGameEvents.CombatStarted, { playerId: player.id, action, roomId, target: defender } as PlayerAction);
    }

    onCombatUpdate() {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            this.diceRoll.emit({
                defenseRoll: data.diceDefense as number,
                attackRoll: data.diceAttack as number,
                attackingPlayerId: data.gameState?.combat?.attacker as string,
                defendingPlayerId: data.gameState?.combat?.defender as string,
            });
            const startingPlayer = data.gameState?.combat?.turn;
            this._combatUpdateData = data;

            if (data.message === CombatResults.ESCAPE_FAILED) {
                this.updateEscapeAttempts(startingPlayer);
                if (startingPlayer === this.playerService.player.id) {
                    this.choicePopUp.emit();
                }
            } else if (startingPlayer === this.playerService.player.id) {
                this.choicePopUp.emit();
            }

            const playerHasMaxEscapeAttempts = data.gameState?.players?.some(
                (player) => player.id === this.playerService.player.id && player.escapeAttempts === 0,
            );

            if (playerHasMaxEscapeAttempts) {
                this.cancelEscapes.emit();
            }

            this.combatEnded(data);
        });
    }

    onCombatStarted() {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatInitiated, (data) => {
            this._combatUpdateData = data;
            const startingPlayer = data.gameState?.combat?.turn;
            const players = data.gameState?.players as Player[];
            const combatInitiator = data.gameState?.combat?.attacker;
            this._combatInitiator = players.find((player) => player.id === combatInitiator);
            const attackedPlayer = data.gameState?.combat?.defender;
            this._attackedPlayer = players.find((player) => player.id === attackedPlayer);
            if (players && this.playerService.player.id) {
                const isPlayerInGame = players.some((player) => player.id === this.playerService.player.id);

                if (isPlayerInGame) {
                    this.actionService.onCombatStart.emit();
                }

                if (startingPlayer === this.playerService.player.id) {
                    setTimeout(() => {
                        this.choicePopUp.emit();
                    }, 0);
                }
            }
        });
    }

    onPlayerDisconnect() {
        this.socketService.on<GameDisconnect>(ActiveGameEvents.PlayerDisconnect, (data) => {
            const combatData = this._combatUpdateData as CombatUpdate;
            this.fetchPlayers(this.playerService.getPlayers())
                .then(() => {
                    const disconnectedPlayerId = data.playerId;
                    const players = combatData.gameState?.players as Player[];
                    const isPlayerInGame = players.some((player) => player.id === disconnectedPlayerId);
                    const combatWinner = players.find((player) => player.id !== disconnectedPlayerId) as Player;
                    const roomPlayers = this._gameRoomPlayers as Player[];

                    if (isPlayerInGame && roomPlayers.length >= 2) {
                        if (this.playerService.player.id === combatWinner.id) {
                            combatWinner.victories = (combatWinner.victories ?? 0) + 1;
                            this.actionService.onCombatEnded.emit();
                            this.alertService.announceWinner('VOUS AVEZ GAGNE LE COMBAT');
                        } else {
                            this.alertService.announceWinner(`Gagnant du combat est: ${combatWinner.name}`);
                        }
                        this.turnService.unfreezeTurn(false);
                        this._combatWinner.next(combatWinner.id);
                        this._combatUpdateData = undefined;
                        this._gameRoomPlayers = undefined;
                    }
                    this.turnService.unfreezeTurn(false);
                    this._combatWinner.next(combatWinner.id);
                    this._combatUpdateData = undefined;
                    this._gameRoomPlayers = undefined;
                    if (this.actionService.hasActionLeftSubject.getValue()) {
                        this.actionService.hasActionLeftSubject.next(false);
                    }
                })
                .catch(() => {
                    return;
                });
        });
    }

    async combatEnded(data: CombatUpdate) {
        this._combatInitiator = undefined;
        this._attackedPlayer = undefined;
        const players = data.gameState?.players as Player[];
        const isPlayerInGame = players.some((player) => player.id === this.playerService.player.id);
        const winner = data.gameState?.players[0] as Player;
        if (data.message === CombatResults.ATTACK_DEFEATED) {
            this.actionService.onCombatEnded.emit();
            this.turnService.unfreezeTurn(false);
            if (isPlayerInGame) {
                if ((winner.victories as number) <= 2) {
                    if (this.playerService.player.id === winner.id) {
                        setTimeout(() => this.alertService.announceWinner('VOUS AVEZ GAGNE LE COMBAT'), SNACKBAR_TIME);
                    } else {
                        setTimeout(() => this.alertService.announceWinner(`Gagnant du combat est: ${winner.name}`), SNACKBAR_TIME);
                    }
                    setTimeout(async () => await this.checkTurn(data), SNACKBAR_TIME);
                    if (this.actionService.hasActionLeftSubject.getValue()) {
                        this.actionService.hasActionLeftSubject.next(false);
                    }
                }
            }
        } else if (data.message === CombatResults.ESCAPE_SUCCEEDED) {
            this.actionService.onCombatEnded.emit();
            this.turnService.unfreezeTurn(false);
            if (this.actionService.hasActionLeftSubject.getValue()) {
                this.actionService.hasActionLeftSubject.next(false);
            }
        }
    }

    async checkTurn(data: CombatUpdate) {
        const currentTurn = (await firstValueFrom(this.turnService.getCurrentTurn())) as Player;
        if (data.gameState?.players[0]?.id !== currentTurn.id) {
            this.turnService.nextTurn();
        }
    }

    async fetchPlayers(playerObservable: Observable<Player[]>) {
        this._gameRoomPlayers = await firstValueFrom(playerObservable);
    }

    setupCombatWinnerListener() {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            if (data.message === CombatResults.ATTACK_DEFEATED) {
                const winnerId = data.gameState?.players[0].id;
                this._combatWinner.next(winnerId);
            }
        });
    }

    setupListeners() {
        this.setupCombatWinnerListener();
        this.onCombatStarted();
        this.onCombatUpdate();
        this.onPlayerDisconnect();
    }

    turnOffListeners() {
        this.socketService.off(ActiveGameEvents.CombatInitiated);
        this.socketService.off(ActiveGameEvents.CombatUpdate);
        this.socketService.off(ActiveGameEvents.PlayerDisconnect);
    }

    ngOnDestroy(): void {
        this.turnOffListeners();
    }
}
