import { Injectable } from '@angular/core';
import { TILE_COST, MOVEMENT_DELAY } from '@common/constants';
import { Directions, TileTypes } from '@common/enums';
import { Position } from '@common/types';
import { Grid, Player, Path, PathfindingResult, Neighbor, QueueItem, ProcessNeighborsParams, AddToQueueParams } from '@common/interfaces';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class PlayerMovementService {
    reachableTiles: Position[] = [];
    highlightedPath: Path = { positions: [], cost: 0, turns: 0 };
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

    getShortestPath(player: Player, target: Position): Path {
        return this.findPaths(player, target).path || { positions: [], cost: 0, turns: 0 };
    }

    async movePlayer(player: Player, path: Path) {
        this.ensureMaxSpeed(player);

        const grid = this.gridSubject$.getValue();

        if (!player || !player.position || path.positions.length === 0) return;

        this.isMoving = true;

        const lastTile = this.highlightedPath.positions[this.highlightedPath.positions.length - 1];
        this.highlightedPath.positions = lastTile ? [lastTile] : [];

        await this.executeMovement(player, path, grid);

        this.resetSpeedIfDepleted(player);
        this.isMoving = false;
        this.highlightedPath = { positions: [], cost: 0, turns: 0 };
    }

    private async executeMovement(player: Player, path: Path, grid: Grid) {
        for (let i = 0; i < path.positions.length; i++) {
            const nextPosition = path.positions[i];
            const prevPosition = i > 0 ? path.positions[i - 1] : player.position;

            if (!nextPosition || !prevPosition) return;

            if (nextPosition.x > prevPosition.x) player.lastDirection = Directions.RIGHT;
            else if (nextPosition.x < prevPosition.x) player.lastDirection = Directions.LEFT;

            await this.delay(MOVEMENT_DELAY);

            this.updateGridCell(prevPosition, null);
            this.setPlayerPosition(player, nextPosition);
            if (i > 0) this.decreaseSpeed(player, grid, nextPosition);
        }
    }

    private isValidMove(position: Position): boolean {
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

    private setPlayerPosition(player: Player, position: Position) {
        const updatedPlayer = { ...player, position };
        this.updateGridCell(position, updatedPlayer);
    }

    private updateGridCell(position: Position, player: Player | null) {
        const grid = this.gridSubject$.getValue();

        if (!grid || !grid.board || position.y < 0 || position.y >= grid.board.length || position.x < 0 || position.x >= grid.board[0].length) return;

        const cell = grid.board[position.x][position.y];
        if (!cell) return;

        cell.player = player ? { ...player, avatar: player.avatar } : undefined;
        this.gridSubject$.next({ ...grid });
    }

    private findPaths(player: Player, target?: Position): PathfindingResult {
        if (!this.isPlayerValid(player)) return { reachableTiles: [] };

        const grid = this.gridSubject$.getValue();
        const maxSpeed = player.stats?.speed ?? 0;

        const queue: QueueItem[] = [];
        const costs: Map<string, number> = new Map();
        const visited = new Set<string>();
        const reachableTiles: Position[] = [];
        const allPaths: Path[] = [];

        this.initializeQueue(queue, player);

        while (queue.length) {
            const current = this.getNextTile(queue);
            if (!current) continue;

            const { position, cost, path, turns, lastDirection } = current;

            if (this.isTileVisited(visited, position)) continue;
            visited.add(`${position.x},${position.y}`);

            reachableTiles.push(position);

            if (this.isTargetPosition(position, target)) {
                allPaths.push({ positions: [...path.positions, position], cost, turns });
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

        return this.getBestPath(allPaths, reachableTiles);
    }

    private isPlayerValid(player: Player): boolean {
        return !!player.position && player.stats?.speed !== undefined && player.stats?.speed >= 0;
    }

    private initializeQueue(queue: QueueItem[], player: Player): void {
        if (!player.position) return;
        queue.push({ position: player.position, cost: 0, path: { positions: [], cost: 0, turns: 0 }, turns: 0, lastDirection: '' });
    }

    private isTileVisited(visited: Set<string>, position: Position): boolean {
        return visited.has(`${position.x},${position.y}`);
    }

    private isTargetPosition(position: Position, target?: Position): boolean {
        return target?.x === position.x && target?.y === position.y;
    }

    private getBestPath(allPaths: Path[], reachableTiles: Position[]): PathfindingResult {
        if (allPaths.length > 0) {
            allPaths.sort((a, b) => a.cost - b.cost || a.positions.length - b.positions.length || a.turns - b.turns);
            return { path: allPaths[0], reachableTiles };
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

    private getNextTile(queue: QueueItem[]): QueueItem | null {
        if (queue.length === 0) return null;
        queue.sort((a, b) => a.cost - b.cost || a.path.positions.length - b.path.positions.length || a.turns - b.turns);
        return queue.shift() || null;
    }

    private processNeighbors(params: ProcessNeighborsParams) {
        const { grid, position, path, cost, turns, lastDirection, costs, queue, maxSpeed } = params;

        const neighbors = this.getNeighbors(position);

        for (const neighbor of neighbors) {
            if (this.shouldSkipNeighbor(neighbor)) continue;

            const neighborTileCost = this.getNeighborTileCost(grid, neighbor);
            const newCost = this.calculateNewCost(cost, neighborTileCost);

            if (this.isCostExceedsMaxSpeed(newCost, maxSpeed)) continue;

            const costKey = this.getCostKey(neighbor);
            const newTurns = this.calculateTurns(turns, lastDirection, neighbor.direction);

            if (this.shouldAddToQueue(costs, costKey, newCost)) {
                this.addToQueue({ queue, neighbor, newCost, path, newTurns, direction: neighbor.direction });
            }
        }
    }

    private getNeighbors(position: Position): Neighbor[] {
        return [
            { position: { x: position.x + 1, y: position.y }, direction: Directions.RIGHT },
            { position: { x: position.x - 1, y: position.y }, direction: Directions.LEFT },
            { position: { x: position.x, y: position.y + 1 }, direction: Directions.UP },
            { position: { x: position.x, y: position.y - 1 }, direction: Directions.DOWN },
        ];
    }

    private shouldSkipNeighbor(neighbor: Neighbor): boolean {
        return !this.isValidMove(neighbor.position);
    }

    private getNeighborTileCost(grid: Grid, neighbor: Neighbor): number {
        const neighborTile = grid.board[neighbor.position.x][neighbor.position.y];
        return TILE_COST.get(neighborTile.tile) ?? 0;
    }

    private calculateNewCost(cost: number, neighborTileCost: number): number {
        return cost + neighborTileCost;
    }

    private isCostExceedsMaxSpeed(newCost: number, maxSpeed: number): boolean {
        return newCost > maxSpeed;
    }

    private getCostKey(neighbor: Neighbor): string {
        return `${neighbor.position.x},${neighbor.position.y}`;
    }

    private calculateTurns(turns: number, lastDirection?: string, currentDirection?: string): number {
        return lastDirection && lastDirection !== currentDirection ? turns + 1 : turns;
    }

    private shouldAddToQueue(costs: Map<string, number>, costKey: string, newCost: number): boolean {
        return !costs.has(costKey) || newCost < (costs.get(costKey) ?? Infinity);
    }

    private addToQueue(params: AddToQueueParams) {
        const { queue, neighbor, newCost, path, newTurns, direction } = params;

        queue.push({
            position: { x: neighbor.position.x, y: neighbor.position.y },
            cost: newCost,
            path: { positions: [...path.positions, { x: neighbor.position.x, y: neighbor.position.y }], cost: newCost, turns: newTurns },
            turns: newTurns,
            lastDirection: direction,
        });
    }

    private async delay(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}
