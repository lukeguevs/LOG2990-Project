import { EventEmitter, Injectable } from '@angular/core';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { Actions, CombatResults, TileTypes } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatUpdate, GameDisconnect, Grid, Player, ToggleDoor } from '@common/interfaces';
import { Position } from '@common/types';
import { BehaviorSubject, firstValueFrom, Observable, Subscription } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class CombatService {
    onCombatStart = new EventEmitter<void>();
    onCombatEnded = new EventEmitter<void>();
    choicePopUp = new EventEmitter<void>();
    cancelEscapes = new EventEmitter<void>();
    escapeAttemptsUpdated = new EventEmitter<{ playerId: string }>();
    diceRoll = new EventEmitter<{ defenseRoll: number; attackRoll: number; attackingPlayerId: string; defendingPlayerId: string }>();
    private _isCombat: boolean = false;
    private _isActionClicked: boolean = false;
    private _isAction: boolean = false;
    private _combatInitiator: Player | undefined = undefined;
    private _attackedPlayer: Player | undefined = undefined;
    private _combatWinner = new BehaviorSubject<string | undefined>(undefined);
    private _hasActionLeftSubject = new BehaviorSubject<boolean>(true);
    private _gridSubscription: Subscription | undefined = undefined;
    private _turnSubscription: Subscription;
    private _newTurnSubscription: Subscription;
    private _grid: Grid;
    private _combatUpdateData: CombatUpdate | undefined;
    private _gameRoomPlayers: Player[] | undefined;

    constructor(
        private activeGridService: ActiveGridService,
        private playerService: PlayerService,
        private socketService: SocketService,
        private turnService: TurnService,
        private alertService: AlertService,
    ) {}

    get isCombat() {
        return this._isCombat;
    }
    get isActionClicked() {
        return this._isActionClicked;
    }

    get combatInitiator() {
        return this._combatInitiator;
    }

    get attackedPlayer() {
        return this._attackedPlayer;
    }

    get hasActionLeft() {
        return this._hasActionLeftSubject.getValue();
    }

    get hasActionLeftSubject() {
        return this._hasActionLeftSubject;
    }

    set isActionClicked(isClicked: boolean) {
        this._isActionClicked = isClicked;
    }

    set isCombat(isCombat: boolean) {
        this._isCombat = isCombat;
    }

    updateEscapeAttempts(playerId: string | undefined) {
        if (playerId) {
            this.escapeAttemptsUpdated.emit({ playerId });
        }
    }

    getCurrentPlayer() {
        this._turnSubscription = this.turnService.getCurrentTurn().subscribe((player) => {
            if (player) {
                this._combatInitiator = player;
            }
        });
    }

    getCombatWinner() {
        return this._combatWinner.asObservable();
    }

    startTrackingGrid(): void {
        this._gridSubscription = this.activeGridService.grid$.subscribe((grid) => {
            if (grid) {
                this._grid = grid;
                this.checkAdjacentPlayersOrDoors(grid);
            }
        });
    }

    stopTrackingGrid(): void {
        if (this._gridSubscription) {
            this._gridSubscription.unsubscribe();
            this._gridSubscription = undefined;
        }
        if (this._turnSubscription) {
            this._turnSubscription.unsubscribe();
        }
        if (this._newTurnSubscription) {
            this._newTurnSubscription.unsubscribe();
        }
    }

    getAdjacentPlayerOrDoor(): boolean {
        this.checkAdjacentPlayersOrDoors(this._grid);
        return this._isAction;
    }

    sendCombatAction(roomId: string, player: Player, action: Actions.ATTACK | Actions.ESCAPE) {
        this.socketService.sendMessage(ActiveGameEvents.CombatAction, { playerId: player.id, action, roomId });
    }

    sendCombatInit(roomId: string, player: Player, action: string) {
        const defender = this._attackedPlayer;
        this.socketService.sendMessage(ActiveGameEvents.CombatStarted, { playerId: player.id, action, roomId, target: defender });
    }

    sendToggledDoor(position: Position, roomId: string, state: TileTypes) {
        if (this._hasActionLeftSubject.value) {
            const isOpened = state === TileTypes.OPENED_DOOR;
            this.socketService.sendMessage(ActiveGameEvents.ToggledDoor, { position, roomId, isOpened });
        }
    }

    onToggledDoor(gridSubject: BehaviorSubject<Grid | undefined>, data: { position: Position; isOpened: boolean }) {
        const grid = gridSubject.getValue() as Grid;
        grid.board[data.position.x][data.position.y].tile = data.isOpened ? TileTypes.OPENED_DOOR : TileTypes.DOOR;
        gridSubject.next(grid);
        this._hasActionLeftSubject.next(false);
    }

    onCombatUpdate() {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            this.diceRoll.emit({
                defenseRoll: data.diceDefense as number,
                attackRoll: data.diceAttack as number,
                attackingPlayerId: data.gameState?.combat?.attacker as string,
                defendingPlayerId: data.gameState?.combat?.defender as string,
            });
            console.log('Combat Action received:', data);
            const startingPlayer = data.gameState?.combat?.turn;
            this._combatUpdateData = data;
            console.log('updated data:', this._combatUpdateData);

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
            if (!this._hasActionLeftSubject.getValue()) {
                this._hasActionLeftSubject.next(false);
            }
        });
    }

    onCombatStarted() {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatInitiated, (data) => {
            console.log('Combat event received:', data);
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
                    this.onCombatStart.emit();
                }

                if (startingPlayer === this.playerService.player.id) {
                    setTimeout(() => {
                        this.choicePopUp.emit();
                    }, 0);
                }
            }

            if (!this._hasActionLeftSubject.getValue()) {
                this._hasActionLeftSubject.next(false);
            }
        });
    }

    onPlayerDisconnect() {
        this.socketService.on<GameDisconnect>(ActiveGameEvents.PlayerDisconnect, (data) => {
            const combatData = this._combatUpdateData as CombatUpdate;
            console.log(combatData);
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
                            console.log('victories:', combatWinner.victories);
                            this.onCombatEnded.emit();
                            this.alertService.announceWinner(`VOUS AVEZ GAGNE LE COMBAT`);
                        } else {
                            this.alertService.announceWinner(`Gagnant du combat est: ${combatWinner.name}`);
                        }
                        this.turnService.unfreezeTurn(false);
                        this._combatWinner.next(combatWinner.id);
                        this._combatUpdateData = undefined;
                        this._gameRoomPlayers = undefined;
                        if (!this._hasActionLeftSubject.getValue()) {
                            this._hasActionLeftSubject.next(false);
                        }
                    }
                    this.turnService.unfreezeTurn(false);
                    this._combatWinner.next(combatWinner.id); //a fix
                    this._combatUpdateData = undefined;
                    this._gameRoomPlayers = undefined;
                    if (!this._hasActionLeftSubject.getValue()) {
                        this._hasActionLeftSubject.next(false);
                    }
                })
                .catch((error) => {
                    console.error('Failed to fetch players:', error);
                });
        });
    }

    combatEnded(data: CombatUpdate) {
        this._combatInitiator = undefined;
        this._attackedPlayer = undefined;
        const players = data.gameState?.players as Player[];
        const isPlayerInGame = players.some((player) => player.id === this.playerService.player.id);
        const winner = data.gameState?.players[0] as Player;
        if (data.message === CombatResults.ATTACK_DEFEATED) {
            this.onCombatEnded.emit();
            this.turnService.unfreezeTurn(false);
            if (isPlayerInGame) {
                if ((winner.victories as number) <= 2) {
                    if (this.playerService.player.id === winner.id) {
                        this.alertService.announceWinner(`VOUS AVEZ GAGNE LE COMBAT`);
                    } else {
                        this.alertService.announceWinner(`Gagnant du combat est: ${winner.name}`);
                        this.fetchPlayers(this.playerService.getPlayers()).then(() => {
                            const player = this._gameRoomPlayers?.find((player) => player.id === this.playerService.player.id);
                            console.log(player?.startingPoint);
                            this.activeGridService.movePlayerAfterCombat({
                                positions: [player?.startingPoint as Position],
                                cost: 0,
                                turns: 0,
                            });
                        });
                    }
                    this.checkTurn(data);
                }
            }
        } else if (data.message === CombatResults.ESCAPE_SUCCEEDED) {
            this.onCombatEnded.emit();
            this.turnService.unfreezeTurn(false);
        }
    }

    async checkTurn(data: CombatUpdate) {
        const currentTurn = (await firstValueFrom(this.turnService.getCurrentTurn())) as Player;
        console.log(currentTurn);
        if (data.gameState?.players[0].id !== currentTurn.id) {
            this.turnService.nextTurn();
        }
    }

    async fetchPlayers(playerObservable: Observable<Player[]>) {
        const players = await firstValueFrom(playerObservable);
        this._gameRoomPlayers = players;
    }

    toggleDoorListener(gridSubject: BehaviorSubject<Grid | undefined>) {
        this.socketService.on<ToggleDoor>(ActiveGameEvents.DoorUpdate, (data) => {
            this.onToggledDoor(gridSubject, data);
        });
    }

    setupCombatWinnerListener() {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            if (data.message === CombatResults.ATTACK_DEFEATED) {
                const winnerId = data.gameState?.players[0].id;
                console.log(winnerId);
                this._combatWinner.next(winnerId);
            }
        });
    }

    setupListeners(gridSubject: BehaviorSubject<Grid | undefined>) {
        this.setupCombatWinnerListener();
        this.listenForTurnChanges();
        this.onCombatStarted();
        this.onCombatUpdate();
        this.toggleDoorListener(gridSubject);
        this.onPlayerDisconnect();
    }

    turnOffListeners() {
        this.socketService.off(ActiveGameEvents.DoorUpdate);
        this.socketService.off(ActiveGameEvents.CombatInitiated);
        this.socketService.off(ActiveGameEvents.CombatUpdate);
        this.socketService.off(ActiveGameEvents.PlayerDisconnect);
    }

    isSpecificPlayerAdjacent(rowIndex: number, colIndex: number, playerId: string, grid: Grid): boolean {
        const adjacentPositions = [
            { row: rowIndex - 1, col: colIndex },
            { row: rowIndex + 1, col: colIndex },
            { row: rowIndex, col: colIndex - 1 },
            { row: rowIndex, col: colIndex + 1 },
        ];

        for (const pos of adjacentPositions) {
            if (this.isValidPosition(pos.row, pos.col, grid)) {
                const player = grid.board[pos.row][pos.col].player;
                if (player && player.id === playerId) {
                    return true;
                }
            }
        }

        return false;
    }

    private listenForTurnChanges() {
        this._newTurnSubscription = this.turnService.onNewTurn.subscribe(() => {
            this._hasActionLeftSubject.next(true);
        });
    }

    private checkAdjacentPlayersOrDoors(grid: Grid): void {
        const playerPosition = this.getPlayerPosition(grid);
        if (!playerPosition) {
            this._combatInitiator = undefined;
            this._attackedPlayer = undefined;
            this._isAction = false;
            this._isActionClicked = false;
            return;
        }

        const { row, col } = playerPosition;

        const adjacentPositions = [
            { row: row - 1, col },
            { row: row + 1, col },
            { row, col: col - 1 },
            { row, col: col + 1 },
        ];

        this.getCurrentPlayer();
        this._isAction = false;

        adjacentPositions.forEach((pos) => {
            if (this.isValidPosition(pos.row, pos.col, grid)) {
                const tile = grid.board[pos.row][pos.col];
                const hasPlayer = tile.player !== undefined;
                const hasDoor = tile.tile === TileTypes.DOOR || tile.tile === TileTypes.OPENED_DOOR;

                if (hasPlayer) {
                    this._attackedPlayer = tile.player as Player;
                    tile.canCombat = true;
                    this._isAction = true;
                }

                if (hasDoor) {
                    this._isAction = true;
                }
            }
        });

        if (!this._isAction) {
            this._isCombat = false;
            this._attackedPlayer = undefined;
        }
    }

    private getPlayerPosition(grid: Grid): { row: number; col: number } | null {
        for (let row = 0; row < grid.board.length; row++) {
            for (let col = 0; col < grid.board[row].length; col++) {
                if (grid.board[row][col].player?.id === this.playerService.player?.id) {
                    return { row, col };
                }
            }
        }
        return null;
    }

    private isValidPosition(row: number, col: number, grid: Grid): boolean {
        return row >= 0 && row < grid.gridSize && col >= 0 && col < grid.gridSize;
    }
}
