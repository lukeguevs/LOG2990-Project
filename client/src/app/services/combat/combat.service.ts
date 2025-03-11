import { Injectable } from '@angular/core';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { Grid } from '@common/interfaces';
import { Subscription } from 'rxjs';
import { PlayerService } from '../player/player.service';

@Injectable({
  providedIn: 'root'
})
export class CombatService {
  private hasAdjacentPlayer: boolean = false; 
  private gridSubscription: Subscription | null = null;

  constructor(private activeGrid: ActiveGridService,
    private playerService: PlayerService,
  ) {}

  startTrackingGrid(): void {
    this.gridSubscription = this.activeGrid.grid$.subscribe(grid => {
      if (grid) {
        this.checkAdjacentPlayers(grid);
      }
    });
  }

  stopTrackingGrid(): void {
    if (this.gridSubscription) {
      this.gridSubscription.unsubscribe();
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
      { row, col: col + 1 }
    ];

    this.hasAdjacentPlayer = adjacentPositions.some(pos =>
      this.isValidPosition(pos.row, pos.col, grid) &&
      grid.board[pos.row][pos.col].player !== undefined
    );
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
    return this.hasAdjacentPlayer;
  }
}
