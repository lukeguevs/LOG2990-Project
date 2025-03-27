import { EventEmitter, Injectable, OnDestroy } from '@angular/core';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { CombatService } from '@app/services/combat/combat.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { Actions, TileTypes } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { Grid, Player, ToggleDoor } from '@common/interfaces';
import { DIRECTIONS } from '@common/shared-utils';
import { Position } from '@common/types';
import { BehaviorSubject, Subscription } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class ActionService implements OnDestroy {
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
        this.init();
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
            this.socketService.sendMessage(ActiveGameEvents.ToggledDoor, { position, roomId, isOpened } as ToggleDoor);
        }
    }

    onToggledDoor(gridSubject: BehaviorSubject<Grid | undefined>, data: ToggleDoor) {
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
            { x: rowIndex - 1, y: colIndex },
            { x: rowIndex + 1, y: colIndex },
            { x: rowIndex, y: colIndex - 1 },
            { x: rowIndex, y: colIndex + 1 },
        ];
        for (const pos of adjacentPositions) {
            if (this.isValidPosition(pos, grid)) {
                const player = grid.board[pos.x][pos.y].player;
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

    init() {
        this.startTrackingGrid();
        this.listenForTurnChanges();
    }

    disableListeners() {
        this.stopTrackingGrid();
        this.stopTurnListener();
        this.socketService.off(ActiveGameEvents.DoorUpdate);
    }

    sendCombatAction(roomId: string, player: Player, action: Actions.ATTACK | Actions.ESCAPE) {
        this.combatService.sendCombatAction(roomId, player, action);
    }
    sendCombatInit(roomId: string, player: Player, action: string) {
        this.combatService.sendCombatInit(roomId, player, action as Actions);
    }

    ngOnDestroy(): void {
        this.disableListeners();
    }

    getPlayerPosition(grid: Grid): Position | null {
        for (let row = 0; row < grid.board.length; row++) {
            for (let col = 0; col < grid.board[row].length; col++) {
                if (grid.board[row][col].player?.id === this.playerService.player?.id) {
                    return { x: row, y: col };
                }
            }
        }
        return null;
    }

    isAdjacent(pos1: Position, pos2: Position): boolean {
        return DIRECTIONS.some(([dx, dy]) => pos1.x + dx === pos2.x && pos1.y + dy === pos2.y);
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

        const adjacentPositions = [
            { x: playerPosition.x - 1, y: playerPosition.y },
            { x: playerPosition.x + 1, y: playerPosition.y },
            { x: playerPosition.x, y: playerPosition.y - 1 },
            { x: playerPosition.x, y: playerPosition.y + 1 },
        ];

        this.getCurrentPlayer();
        this._isAction = false;

        adjacentPositions.forEach((pos) => {
            if (this.isValidPosition(pos, grid)) {
                const tile = grid.board[pos.x][pos.y];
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

        
    private isValidPosition(position: Position, grid: Grid): boolean {
        return position.x >= 0 && position.x < grid.gridSize && position.y >= 0 && position.y < grid.gridSize;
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
