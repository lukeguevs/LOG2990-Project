import { Injectable } from '@angular/core';
import { TILE_COST, TileTypes } from '@common/constants';
import { Grid, Player, Position } from '@common/interfaces';
import { BehaviorSubject } from 'rxjs';

const MOVEMENT_DELAY = 150;

@Injectable({
    providedIn: 'root',
})
export class PlayerMovementService {
    reachableTiles: Position[] = [];
    highlightedPath: Position[] = [];
    isMoving: boolean = false;

    gridSubject$: BehaviorSubject<Grid> = new BehaviorSubject<Grid>({
        _id: '',
        name: '',
        description: '',
        gameMode: '',
        isHidden: false,
        gridSize: 10,
        imagePayload: '',
        board: [],
        lastModified: '',
    });

    setGrid(grid: Grid) {
        this.gridSubject$.next(grid);
    }

    async getReachableTiles(player: Player) {
        this.reachableTiles = this.findPaths(player).reachableTiles;
    }

    getShortestPath(player: Player, target: Position): Position[] {
        return this.findPaths(player, target).path || [];
    }

    async movePlayer(player: Player, newPosition: Position) {
        this.ensureMaxSpeed(player);

        const grid = this.gridSubject$.getValue();
        const path = this.getShortestPath(player, newPosition);

        if (!player || !player.position || path.length === 0) return;

        this.isMoving = true;

        for (let i = 0; i < path.length; i++) {
            const nextPosition = path[i];
            const prevPosition = i > 0 ? path[i - 1] : player.position;

            if (nextPosition.x > prevPosition.x) player.lastDirection = 'right';
            else if (nextPosition.x < prevPosition.x) player.lastDirection = 'left';

            await this.delay(MOVEMENT_DELAY);
            if (i > 0) this.updateGridCell(prevPosition, null);
            this.setPlayerPosition(player, nextPosition);

            if (i > 0) this.decreaseSpeed(player, grid, nextPosition);
        }
        this.resetSpeedIfDepleted(player);
        this.isMoving = false;
    }

    isValidMove(position: Position): boolean {
        const grid = this.gridSubject$.getValue();
        const gridSize = Number(grid.gridSize);

        if (position.x < 0 || position.y < 0 || position.x >= gridSize || position.y >= gridSize) {
            return false;
        }

        return (
            grid.board[position.x][position.y].tile !== TileTypes.WALL &&
            grid.board[position.x][position.y].tile !== TileTypes.DOOR &&
            !grid.board[position.x][position.y].player
        );
    }

    setPlayerPosition(player: Player, position: Position) {
        const updatedPlayer = { ...player, position };
        this.updateGridCell(position, updatedPlayer);
    }

    updateGridCell(position: Position, player: Player | null) {
        const grid = this.gridSubject$.getValue();

        if (!grid || !grid.board || position.y < 0 || position.y >= grid.board.length || position.x < 0 || position.x >= grid.board[0].length) return;

        const cell = grid.board[position.x][position.y];
        if (!cell) return;

        cell.player = player ? { ...player, avatar: player.avatar } : undefined;
        this.gridSubject$.next({ ...grid });
    }

    findPaths(player: Player, target?: Position): { path?: Position[]; reachableTiles: Position[] } {
        if (!player.position || !player.stats?.speed || player.stats?.speed < 0) return { reachableTiles: [] };

        const grid = this.gridSubject$.getValue();
        const maxSpeed = player.stats.speed;

        const queue: { position: Position; cost: number; path: Position[]; turns: number; lastDirection?: string }[] = [];
        const costs: Map<string, number> = new Map();
        const visited = new Set<string>();
        const reachableTiles: Position[] = [];
        const allPaths: { path: Position[]; cost: number; turns: number }[] = [];

        queue.push({ position: player.position, cost: 0, path: [], turns: 0, lastDirection: '' });
        costs.set(`${player.position.x},${player.position.y}`, 0);

        while (queue.length) {
            const current = this.getNextTile(queue);
            if (!current) continue;

            const { position, cost, path, turns, lastDirection } = current;

            if (visited.has(`${position.x},${position.y}`)) continue;
            visited.add(`${position.x},${position.y}`);

            reachableTiles.push(position);

            if (target && position.x === target.x && position.y === target.y) {
                allPaths.push({ path: [...path, position], cost, turns });
            }

            this.processNeighbors({
                grid,
                position,
                path,
                cost,
                turns,
                lastDirection,
                costs,
                queue,
                maxSpeed,
            });
        }

        if (allPaths.length > 0) {
            allPaths.sort((a, b) => a.cost - b.cost || a.path.length - b.path.length || a.turns - b.turns);
            return { path: allPaths[0].path, reachableTiles };
        }

        return { reachableTiles };
    }

    private ensureMaxSpeed(player: Player) {
        if (player && player.stats && !player?.stats?.maxSpeed) {
            player.stats.maxSpeed = player.stats.speed;
        }
    }

    private decreaseSpeed(player: Player, grid: Grid, position: Position) {
        const tile = grid.board[position.x][position.y];
        const tileCost = TILE_COST.get(tile.tile) ?? 0;
        if (player.stats?.speed) {
            player.stats.speed -= tileCost;
        }
    }

    private resetSpeedIfDepleted(player: Player) {
        if (player.stats?.maxSpeed && player.stats?.speed === 0) {
            player.stats.speed = player.stats.maxSpeed;
        }
    }

    private getNextTile(
        queue: { position: Position; cost: number; path: Position[]; turns: number; lastDirection?: string }[],
    ): { position: Position; cost: number; path: Position[]; turns: number; lastDirection?: string } | null {
        if (queue.length === 0) return null;
        queue.sort((a, b) => a.cost - b.cost || a.path.length - b.path.length || a.turns - b.turns);
        return queue.shift() || null;
    }

    private processNeighbors(params: {
        grid: Grid;
        position: Position;
        path: Position[];
        cost: number;
        turns: number;
        lastDirection?: string;
        costs: Map<string, number>;
        queue: unknown[];
        maxSpeed: number;
    }) {
        const { grid, position, path, cost, turns, lastDirection, costs, queue, maxSpeed } = params;

        const neighbors = [
            { x: position.x + 1, y: position.y, direction: 'right' },
            { x: position.x - 1, y: position.y, direction: 'left' },
            { x: position.x, y: position.y + 1, direction: 'up' },
            { x: position.x, y: position.y - 1, direction: 'down' },
        ];

        for (const neighbor of neighbors) {
            if (!this.isValidMove(neighbor)) continue;

            const neighborTile = grid.board[neighbor.x][neighbor.y];
            const neighborTileCost = TILE_COST.get(neighborTile.tile) ?? 0;
            const newCost = cost + neighborTileCost;

            if (newCost > maxSpeed) continue;

            const costKey = `${neighbor.x},${neighbor.y}`;
            const newTurns = lastDirection && lastDirection !== neighbor.direction ? turns + 1 : turns;

            if (!costs.has(costKey) || newCost < (costs.get(costKey) ?? Infinity)) {
                costs.set(costKey, newCost);
                queue.push({
                    position: neighbor,
                    cost: newCost,
                    path: [...path, position],
                    turns: newTurns,
                    lastDirection: neighbor.direction,
                });
            }
        }
    }

    private async delay(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}
