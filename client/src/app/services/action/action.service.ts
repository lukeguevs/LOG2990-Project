import { EventEmitter, Injectable } from '@angular/core';
import { Actions, TileTypes } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { Grid, Player, ToggleDoor } from '@common/interfaces';
import { Position } from '@common/types';
import { BehaviorSubject, Subscription } from 'rxjs';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { CombatService } from '@app/services/combat/combat.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';

@Injectable({
    providedIn: 'root',
})
export class ActionService {
    onCombatStart = new EventEmitter<void>();
    onCombatEnded = new EventEmitter<void>();
    hasActionLeftSubject = new BehaviorSubject<boolean>(true);
    private _gridSubscription: Subscription | undefined = undefined;
    private _turnSubscription: Subscription;
    private _newTurnSubscription: Subscription;
    private _grid: Grid;
    private _isAction: boolean = false;
    private _isActionClicked: boolean = false;
    private _isCombat: boolean = false;

    constructor(
        private activeGridService: ActiveGridService,
        private socketService: SocketService,
        private turnService: TurnService,
        private playerService: PlayerService,
        private combatService: CombatService,
    ) {
        this.enableListeners();
    }

    get isActionClicked() {
        return this._isActionClicked;
    }
    get hasActionLeft() {
        return this.hasActionLeftSubject.getValue();
    }

    get isCombat() {
        return this._isCombat;
    }

    set isActionClicked(isClicked: boolean) {
        this._isActionClicked = isClicked;
    }

    set isCombat(isCombat: boolean) {
        this._isCombat = isCombat;
    }

    sendToggledDoor(position: Position, roomId: string, state: TileTypes) {
        if (this.hasActionLeftSubject.getValue()) {
            const isOpened = state === TileTypes.OPENED_DOOR;
            this.socketService.sendMessage(ActiveGameEvents.ToggledDoor, { position, roomId, isOpened });
        }
    }

    onToggledDoor(gridSubject: BehaviorSubject<Grid | undefined>, data: { position: Position; isOpened: boolean }) {
        const grid = gridSubject.getValue() as Grid;
        grid.board[data.position.x][data.position.y].tile = data.isOpened ? TileTypes.OPENED_DOOR : TileTypes.DOOR;
        gridSubject.next(grid);
        if (this.turnService.isMyTurn()) {
            this.hasActionLeftSubject.next(false);
        }
    }

    toggleDoorListener(gridSubject: BehaviorSubject<Grid | undefined>) {
        this.socketService.on<ToggleDoor>(ActiveGameEvents.DoorUpdate, (data) => {
            this.onToggledDoor(gridSubject, data);
        });
    }

    getAdjacentPlayerOrDoor(): boolean {
        this.checkAdjacentPlayersOrDoors(this._grid);
        return this._isAction;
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

    getCurrentPlayer() {
        this._turnSubscription = this.turnService.getCurrentTurn().subscribe((player) => {
            if (player) {
                this.combatService.combatInitiator = player;
            }
        });
    }

    getCombatWinner() {
        this.combatService.getCombatWinner();
    }

    enableListeners() {
        this.startTrackingGrid();
        this.setUpCombatListeners();
        this.listenForTurnChanges();
    }

    disableListeners() {
        this.stopTrackingGrid();
        this.turnOffCombatListeners();
        this.stopTurnListener();
    }

    sendCombatAction(roomId: string, player: Player, action: Actions.ATTACK | Actions.ESCAPE) {
        this.combatService.sendCombatAction(roomId, player, action);
    }
    sendCombatInit(roomId: string, player: Player, action: string) {
        this.combatService.sendCombatInit(roomId, player, action);
    }
    private setUpCombatListeners() {
        this.combatService.setupListeners();
    }
    private turnOffCombatListeners() {
        this.combatService.turnOffListeners();
    }

    private checkAdjacentPlayersOrDoors(grid: Grid): void {
        const playerPosition = this.getPlayerPosition(grid);
        if (!playerPosition) {
            this.combatService.combatInitiator = undefined;
            this.combatService.attackedPlayer = undefined;
            this._isAction = false;
            this.isActionClicked = false;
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
                    this.combatService.attackedPlayer = tile.player as Player;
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
            this.combatService.attackedPlayer = undefined;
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

    private listenForTurnChanges() {
        this._newTurnSubscription = this.turnService.onNewTurn.subscribe(() => {
            this.hasActionLeftSubject.next(true);
        });
    }

    private startTrackingGrid(): void {
        this.hasActionLeftSubject.next(true);
        this._gridSubscription = this.activeGridService.grid$.subscribe((grid) => {
            if (grid) {
                this._grid = grid;
                this.checkAdjacentPlayersOrDoors(grid);
            }
        });
    }

    private stopTrackingGrid(): void {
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

    private stopTurnListener() {
        if (this._newTurnSubscription) {
            this._newTurnSubscription.unsubscribe();
        }
    }
}
