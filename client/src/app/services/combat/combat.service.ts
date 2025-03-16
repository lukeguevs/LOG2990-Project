import { Injectable } from '@angular/core';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { TileTypes } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatAction, Grid, Player, PlayerAction } from '@common/interfaces';
import { Position } from '@common/types';
import { Subscription } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class CombatService {
    isCombat: boolean = false;
    actionClicked: boolean = false;
    noMoreActions: boolean = false;
    isAction: boolean = false;
    combatInitiater: Player | undefined = undefined;
    attackedPlayer: Player | undefined = undefined;
    private gridSubscription: Subscription | undefined = undefined;
    private grid: Grid;

    constructor(
        private activeGrid: ActiveGridService,
        private playerService: PlayerService,
        private socketService: SocketService,
        private turnService: TurnService,
    ) {}


    getCurrentPlayer() {
        this.turnService.getCurrentTurn().subscribe((player) => {
            if (player) {
                this.combatInitiater = player;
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

    sendCombatAction(roomId: string, player: Player, action: 'attack' | 'escape') {
        this.socketService.sendMessage(ActiveGameEvents.CombatAction, { playerId: player.id, action, roomId });
    }

    sendCombatInit(roomId: string, player: Player, action: string) {
        const defender = this.attackedPlayer;
        this.socketService.sendMessage(ActiveGameEvents.CombatStarted, { playerId: player.id, action, roomId, targetPosition: defender?.position });
    }

    sendToggledDoor(position:Position ,roomId:string, state:TileTypes){
        this.socketService.sendMessage(ActiveGameEvents.ToggledDoor,{position,roomId,state});
    }

    onToggledDoor(grid:Grid){
        this.socketService.on('doorUpdated', (data: { position:Position; newState: TileTypes }) => {
            grid.board[data.position.x][data.position.y].tile = (data.newState);
            this.actionClicked = false;
            this.noMoreActions = true;
        });
    }

    onCombatUpdate() {
        this.socketService.on<CombatAction>(ActiveGameEvents.CombatUpdate, (data) => {
            console.log('Combat Action received:', data);
            this.actionClicked = false;
            this.noMoreActions = true;
        });
    }

    onCombatStarted() {
        this.socketService.on<PlayerAction>(ActiveGameEvents.CombatInitiated, (data) => {
            console.log('Combat event received:', data);
            this.actionClicked = false;
            this.noMoreActions = true;
        });
    }
    private checkAdjacentPlayersOrDoors(grid: Grid): void {
        const playerPosition = this.getPlayerPosition(grid);
        if (!playerPosition) {
            this.combatInitiater = undefined;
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
        this.actionClicked = false;
    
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
