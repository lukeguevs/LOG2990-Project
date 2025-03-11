import { Injectable } from '@angular/core';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { Grid } from '@common/interfaces';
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
            this.hasAdjacentPlayer = false;
            return;
        }
    
        const { row, col } = playerPosition;
    
        const adjacentPositions = [
            { row: row - 1, col },
            { row: row + 1, col },
            { row, col: col - 1 },
            { row, col: col + 1 },
        ];
    
        this.hasAdjacentPlayer = false;
    
        
        adjacentPositions.forEach((pos) => {
            const isValid = this.isValidPosition(pos.row, pos.col, grid);
            const hasPlayer = isValid && grid.board[pos.row][pos.col].player !== undefined;
            if (isValid && hasPlayer) {
                this.hasAdjacentPlayer = true;
                grid.board[pos.row][pos.col].canCombat = true; 
            } else {
                grid.board[pos.row][pos.col].canCombat = false;
            }
        });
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
        const isValid = row >= 0 && row < grid.gridSize && col >= 0 && col < grid.gridSize;
        return isValid;
    }

    getAdjacentPlayer(): boolean {
        this.checkAdjacentPlayers(this.grid);
        return this.hasAdjacentPlayer;
    }
}
