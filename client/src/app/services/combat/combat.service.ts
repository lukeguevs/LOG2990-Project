import { Injectable } from '@angular/core';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { Grid, Player } from '@common/interfaces'; // Assuming Player is defined in interfaces
import { Position } from '@common/types';
import { Subscription } from 'rxjs';
import { PlayerService } from '../player/player.service';

@Injectable({
    providedIn: 'root',
})
export class CombatService {
    private hasAdjacentPlayer: boolean = false;
    private gridSubscription: Subscription | null = null;
    private grid: Grid;
    isCombat: boolean = false;
    combatCell: Position;
    
    combatInitiater: Player | null = null;
    attackedPlayer: Player | null = null;

    constructor(
        private activeGrid: ActiveGridService,
        private playerService: PlayerService,
    ) {}

    startTrackingGrid(): void {
        this.gridSubscription = this.activeGrid.grid$.subscribe((grid) => {
            if (grid) {
                this.grid = grid;
                this.checkAdjacentPlayers(grid);
            }
        });
    }

    stopTrackingGrid(): void {
        if (this.gridSubscription) {
            this.gridSubscription.unsubscribe();
            this.gridSubscription = null;
        }
    }

    private checkAdjacentPlayers(grid: Grid): void {
        const playerPosition = this.getPlayerPosition(grid);
        
        if (!playerPosition) {
            this.resetCombatState();
            return;
        }
    
        this.combatInitiater = this.playerService.player; 
        this.hasAdjacentPlayer = this.findAdjacentEnemies(playerPosition, grid);
        
        if (!this.hasAdjacentPlayer) {
            this.isCombat = false;
            this.attackedPlayer = null;
        }
    }
    
    private resetCombatState(): void {
        this.hasAdjacentPlayer = false;
        this.isCombat = false;
        this.combatInitiater = null;
        this.attackedPlayer = null;
    }
    
    private findAdjacentEnemies(playerPosition: { row: number; col: number }, grid: Grid): boolean {
        const { row, col } = playerPosition;
        const adjacentPositions = this.getAdjacentPositions(row, col);
        let enemyFound = false;
    
        adjacentPositions.forEach((pos) => {
            if (this.isValidPosition(pos.row, pos.col, grid)) {
                const cell = grid.board[pos.row][pos.col];
                const hasPlayer = cell.player !== undefined;
    
                if (hasPlayer) {
                    this.attackedPlayer = cell.player as Player;
                    cell.canCombat = true;
                    this.isCombat = true;
                    enemyFound = true;
                } else {
                    cell.canCombat = false;
                }
            }
        });
    
        return enemyFound;
    }
    
    private getAdjacentPositions(row: number, col: number): { row: number; col: number }[] {
        return [
            { row: row - 1, col },
            { row: row + 1, col },
            { row, col: col - 1 },
            { row, col: col + 1 },
        ];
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

    getAdjacentPlayer(): boolean {
        this.checkAdjacentPlayers(this.grid);
        return this.hasAdjacentPlayer;
    }
}
