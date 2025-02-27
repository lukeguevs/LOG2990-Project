import { Injectable } from '@angular/core';
import { TILE_COST, TileTypes } from '@common/constants';
import { Grid, Player, Position } from '@common/interfaces';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class PlayerMovementService {
    private player$: BehaviorSubject<Player> = new BehaviorSubject<Player>({
        id: 'default-player',
        isHost: false,
        name: 'Joueur 1',
        avatar: 'default-avatar.png',
        stats: {
            life: 100,
            speed: 5,
            attack: 10,
            defense: 5,
        },
        victories: 0,
        position: { x: 0, y: 0 },
    });

    private gridSubject$: BehaviorSubject<Grid> = new BehaviorSubject<Grid>({
        _id: '',
        gameMode: '',
        board: [],
        isHidden: false,
        name: '',
        description: '',
        gridSize: 10,
        imagePayload: '',
        lastModified: '',
    });
    grid$ = this.gridSubject$.asObservable();

    constructor() {}

    setGrid(grid: Grid) {
        this.gridSubject$.next(grid);
    }

    setPlayerPosition(position: Position) {
        const player = this.player$.value;
        this.player$.next({ ...player, position });

        const previousPosition = player.position;
        if (previousPosition) {
            this.updateGridCell(previousPosition, null);
        }

        this.updateGridCell(position, player);
    }

    private updateGridCell(position: Position, player: Player | null) {
        const grid = this.gridSubject$.getValue();
        const cell = grid.board[position.y][position.x];

        if (player) {
            cell.player = player;
        } else {
            cell.player = undefined;
        }
    }

    getPlayerObservable() {
        return this.player$.asObservable();
    }

    getReachableTiles(): Position[] {
        const player = this.player$.value;
        if (!player.position) return [];
        const { x, y } = player.position;
        const reachable: Position[] = [];
        const queue: { pos: Position; cost: number }[] = [{ pos: { x, y }, cost: 0 }];
        const visited = new Set<string>();

        while (queue.length > 0) {
            const { pos, cost } = queue.shift()!;
            const key = `${pos.x},${pos.y}`;

            if (visited.has(key) || cost > (player.stats?.speed ?? 0)) continue;
            visited.add(key);
            reachable.push(pos);

            for (const [dx, dy] of [
                [0, 1],
                [0, -1],
                [1, 0],
                [-1, 0],
            ]) {
                const newX = pos.x + dx;
                const newY = pos.y + dy;
                if (this.isValidMove(newX, newY)) {
                    const nextCost = cost + this.getMovementCost(newX, newY);
                    queue.push({ pos: { x: newX, y: newY }, cost: nextCost });
                }
            }
        }

        return reachable;
    }

    findOptimalPath(target: Position): Position[] {
        const player = this.player$.value;

        if (!player.position) return [];

        const start = player.position;
        const queue: { pos: Position; cost: number; path: Position[] }[] = [{ pos: start, cost: 0, path: [start] }];
        const visited = new Set<string>();

        while (queue.length > 0) {
            const { pos, cost, path } = queue.shift()!;
            const key = `${pos.x},${pos.y}`;

            if (visited.has(key) || cost > (player.stats?.speed ?? 0)) continue;
            visited.add(key);

            if (pos.x === target.x && pos.y === target.y) return path.slice(1);

            for (const [dx, dy] of [
                [0, 1],
                [0, -1],
                [1, 0],
                [-1, 0],
            ]) {
                const newX = pos.x + dx;
                const newY = pos.y + dy;
                if (this.isValidMove(newX, newY)) {
                    const nextCost = cost + this.getMovementCost(newX, newY);
                    queue.push({ pos: { x: newX, y: newY }, cost: nextCost, path: [...path, { x: newX, y: newY }] });
                }
            }

            queue.sort((a, b) => a.cost - b.cost);
        }

        return [];
    }

    async movePlayer(target: Position) {
        const path = this.findOptimalPath(target);
        if (path.length === 0) return;

        for (const pos of path) {
            await this.delay(150);
            this.updatePlayerPosition(pos);
        }
    }

    private isValidMove(x: number, y: number): boolean {
        const grid = this.gridSubject$.getValue();

        if (x < 0 || y < 0 || x >= Number(grid.gridSize) || y >= Number(grid.gridSize)) {
            console.error(`Indices de grille invalides : x=${x}, y=${y}`);
            return false;
        }

        return grid.board[x][y].tile != TileTypes.WALL && grid.board[x][y].tile != TileTypes.DOOR && !grid.board[x][y].player;
    }

    private getMovementCost(x: number, y: number): number {
        const grid = this.gridSubject$.getValue();
        return (TILE_COST.get(grid?.board[x][y].tile) as number) ?? 1;
    }

    private updatePlayerPosition(position: Position) {
        const player = this.player$.value;
        const movementCost = this.getMovementCost(position.x, position.y);
        const newSpeed = Math.max(0, (player.stats?.speed ?? 0) - movementCost);

        if (player.stats) {
            this.player$.next({
                ...player,
                position,
                stats: {
                    ...player.stats,
                    speed: newSpeed,
                },
            });
        }
    }

    private async delay(ms: number) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}
