import { Injectable } from '@angular/core';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { ActiveGameEvents } from '@common/gateway-events';
import { Grid, Player } from '@common/interfaces';
import { Position } from '@common/types';
import { Observable, Subscription } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class CombatService {
    private hasAdjacentPlayer: boolean = false;
    private gridSubscription: Subscription | null = null;
    private grid: Grid;
    isCombat: boolean = false;
    combatCell: Position;

    combatInitiater: Player | undefined = undefined;
    attackedPlayer: Player | undefined = undefined;

    constructor(
        private activeGrid: ActiveGridService,
        private playerService: PlayerService,
        private socketService: SocketService,
        private turnService: TurnService,
    ) {}

    getCurrentPlayer() {
        this.turnService.getCurrentTurn().subscribe(player => {
            if (player) {
                this.combatInitiater = player;
            }
        });
    }
    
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
            this.combatInitiater = undefined;
            this.attackedPlayer = undefined;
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
        this.getCurrentPlayer();

        adjacentPositions.forEach((pos) => {
            const isValid = this.isValidPosition(pos.row, pos.col, grid);
            const hasPlayer = isValid && grid.board[pos.row][pos.col].player !== undefined;
            if (isValid && hasPlayer) {
                this.hasAdjacentPlayer = true;
                this.attackedPlayer = grid.board[pos.row][pos.col].player as Player;
                grid.board[pos.row][pos.col].canCombat = true;
            } else {
                grid.board[pos.row][pos.col].canCombat = false;
            }
        });
        if (!this.hasAdjacentPlayer) {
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

    getAdjacentPlayer(): boolean {
        this.checkAdjacentPlayers(this.grid);
        return this.hasAdjacentPlayer;
    }

    sendCombatAction(player: Player, action: 'attack' | 'escape') {
        this.socketService.sendMessage('combatAction', { playerId: player.id, action });
    }

    sendCombatInit(roomId:string, player: Player, action: string) {
        this.socketService.sendMessage(ActiveGameEvents.CombatStarted, { playerId: player.id, action, roomId });
    }

    onCombatUpdate(): Observable<unknown> {
        return new Observable((observer) => {
            const callback = (data: unknown) => observer.next(data);
            this.socketService.on('combatUpdate', callback);

            return () => this.socketService.off('combatUpdate', callback);
        });
    }

    onCombatStarted(): Observable<unknown> {
        return new Observable((observer) => {
            const callback = (data: unknown) => observer.next(data);
            this.socketService.on('combatInitiated', callback);

            return () => this.socketService.off('combatInitiated', callback);
        });
    }
}
