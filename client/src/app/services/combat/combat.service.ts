import { EventEmitter, Injectable } from '@angular/core';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { Actions, TileTypes } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatAction, Grid, Player, PlayerAction } from '@common/interfaces';
import { Position } from '@common/types';
import { BehaviorSubject, Subscription } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class CombatService {
    isCombat: boolean = false;
    actionClicked: boolean = false;
    noMoreActions: boolean = false;
    isAction: boolean = false;
    combatInitiator: Player | undefined = undefined;
    attackedPlayer: Player | undefined = undefined;
    onCombatStart = new EventEmitter<void>();
    private gridSubscription: Subscription | undefined = undefined;
    private grid: Grid;

    constructor(
        private activeGrid: ActiveGridService,
        private playerService: PlayerService,
        private socketService: SocketService,
        private turnService: TurnService,
    ) {
        this.listenForTurnChanges();
    }

    getCurrentPlayer() {
        this.turnService.getCurrentTurn().subscribe((player) => {
            if (player) {
                this.combatInitiator = player;
            }
        });
    }

    startTrackingGrid(): void {
        this.gridSubscription = this.activeGrid.grid$.subscribe((grid) => {
            if (grid) {
                this.grid = grid;
                this.checkAdjacentPlayersOrDoors(grid);
            }
        });
    }

    stopTrackingGrid(): void {
        if (this.gridSubscription) {
            this.gridSubscription.unsubscribe();
            this.gridSubscription = undefined;
        }
    }

    getAdjacentPlayerOrDoor(): boolean {
        this.checkAdjacentPlayersOrDoors(this.grid);
        return this.isAction;
    }

    sendCombatAction(roomId: string, player: Player, action: Actions.ATTACK | Actions.ESCAPE) {
        this.socketService.sendMessage(ActiveGameEvents.CombatAction, { playerId: player.id, action, roomId });
    }

    sendCombatInit(roomId: string, player: Player, action: string) {
        const defender = this.attackedPlayer;
        this.socketService.sendMessage(ActiveGameEvents.CombatStarted, { playerId: player.id, action, roomId, targetPosition: defender?.position });
    }

    sendToggledDoor(position: Position, roomId: string, state: TileTypes) {
        const isOpened = state === TileTypes.OPENED_DOOR;
        this.socketService.sendMessage(ActiveGameEvents.ToggledDoor, { position, roomId, isOpened });
    }

    onToggledDoor(gridSubject: BehaviorSubject<Grid | undefined>, data: { position: Position; isOpened: boolean }) {
        const grid = gridSubject.getValue() as Grid;
        grid.board[data.position.x][data.position.y].tile = data.isOpened ? TileTypes.OPENED_DOOR : TileTypes.DOOR;
        gridSubject.next(grid);
        this.noMoreActions = true;
    }

    onCombatUpdate() {
        this.socketService.on<CombatAction>(ActiveGameEvents.CombatUpdate, (data) => {
            console.log('Combat Action received:', data);
            this.noMoreActions = true;
        });
    }

    onCombatStarted() {
        this.socketService.on<PlayerAction>(ActiveGameEvents.CombatInitiated, (data) => {
            console.log('Combat event received:', data);
            this.noMoreActions = true;
        });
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
        this.turnService.onNewTurn.subscribe(() => {
            console.log("Turn changed! Resetting combat state.");
            this.noMoreActions = false;
        });
    }

    private checkAdjacentPlayersOrDoors(grid: Grid): void {
        const playerPosition = this.getPlayerPosition(grid);
        if (!playerPosition) {
            this.combatInitiator = undefined;
            this.attackedPlayer = undefined;
            this.isAction = false;
            this.actionClicked = false;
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
        this.isAction = false;

        adjacentPositions.forEach((pos) => {
            if (this.isValidPosition(pos.row, pos.col, grid)) {
                const tile = grid.board[pos.row][pos.col];
                const hasPlayer = tile.player !== undefined;
                const hasDoor = tile.tile === TileTypes.DOOR || tile.tile === TileTypes.OPENED_DOOR;

                if (hasPlayer) {
                    this.attackedPlayer = tile.player as Player;
                    tile.canCombat = true;
                    this.isAction = true;
                }

                if (hasDoor) {
                    this.isAction = true;
                }
            }
        });

        if (!this.isAction) {
            this.isCombat = false;
            this.attackedPlayer = undefined;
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
