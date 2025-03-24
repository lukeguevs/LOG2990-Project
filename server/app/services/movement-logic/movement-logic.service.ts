import { TILE_COST } from '@common/constants';
import { Grid, Neighbor, Path, PathfindingResult, Player, QueueItem } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable } from '@nestjs/common';
import { Directions, TileTypes } from '@common/enums';

@Injectable()
export class MovementService {
    private readonly MOVEMENT_DELAY = 300;
    decreaseSpeed(player: Player, grid: Grid, position: Position) {
        const tile = grid.board[position.x][position.y];
        const tileCost = TILE_COST.get(tile.tile) ?? 0;
        if (player.stats?.speed) {
            player.stats.speed -= tileCost;
        }
    }

    async delay(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    async moveVirtualPlayer(player: Player, grid: Grid, targetPosition?: Position): Promise<void> {
        if (!player.position || player.stats?.speed === undefined || player.stats.speed <= 0) {
            return;
        }

        // Find possible paths within current speed
        const pathfindingResult = this.findPaths(grid, player, targetPosition);

        // If we have a specific target and found a path to it, use that
        if (targetPosition && pathfindingResult.path) {
            await this.followPath(player, grid, pathfindingResult.path);
            return;
        }

        // Otherwise move randomly to a reachable tile
        if (pathfindingResult.reachableTiles.length > 0) {
            const randomIndex = Math.floor(Math.random() * pathfindingResult.reachableTiles.length);
            const randomTarget = pathfindingResult.reachableTiles[randomIndex];
            const pathToRandom = this.findPaths(grid, player, randomTarget).path;

            if (pathToRandom) {
                await this.followPath(player, grid, pathToRandom);
            }
        }
    }

    private async followPath(player: Player, grid: Grid, path: Path): Promise<void> {
        for (const position of path.positions) {
            if (player.stats?.speed === undefined || player.stats.speed <= 0) break;

            // Update direction
            if (player.position) {
                if (position.x > player.position.x) player.lastDirection = Directions.RIGHT;
                else if (position.x < player.position.x) player.lastDirection = Directions.LEFT;
            }

            // Move to next position
            this.updatePlayerPosition(player, grid, position);

            // Apply speed reduction
            this.decreaseSpeed(player, grid, position);

            // Add delay between steps
            await this.delay(this.MOVEMENT_DELAY);
        }
    }

    private updatePlayerPosition(player: Player, grid: Grid, newPosition: Position): void {
        // Clear old position
        if (player.position) {
            const oldCell = grid.board[player.position.x][player.position.y];
            oldCell.player = undefined;
        }

        // Set new position
        player.position = newPosition;
        const newCell = grid.board[newPosition.x][newPosition.y];
        newCell.player = player;
    }

    private findPaths(grid: Grid, player: Player, target?: Position): PathfindingResult {
        const speed = player.stats?.speed ?? 0;
        const queue: QueueItem[] = [];
        const costs: Map<string, number> = new Map();
        const visited = new Set<string>();
        const reachableTiles: Position[] = [];
        const allPaths: Path[] = [];

        if (!player.position) {
            return { reachableTiles: [] };
        }

        // Initialize with starting position
        queue.push({
            position: player.position,
            cost: 0,
            path: { positions: [], cost: 0, turns: 0 },
            turns: 0,
            lastDirection: ''
        });

        while (queue.length > 0) {
            const current = this.getNextTile(queue);
            if (!current) break;

            const { position, cost, path, turns, lastDirection } = current;

            // Skip if already visited
            if (visited.has(`${position.x},${position.y}`)) continue;
            visited.add(`${position.x},${position.y}`);

            // Add to reachable tiles if not starting position
            if (!(player.position.x === position.x && player.position.y === position.y)) {
                reachableTiles.push(position);
            }

            // If we found our target, record the path
            if (target && position.x === target.x && position.y === target.y) {
                allPaths.push({ positions: [...path.positions, position], cost, turns });
            }

            // Process neighbors
            this.processNeighbors(grid, {
                position,
                path,
                cost,
                turns,
                lastDirection,
                costs,
                queue,
                speed,
                player
            });
        }

        return this.getBestPath(allPaths, reachableTiles);
    }

    private processNeighbors(grid: Grid, params: {
        position: Position;
        path: Path;
        cost: number;
        turns: number;
        lastDirection: string;
        costs: Map<string, number>;
        queue: QueueItem[];
        speed: number;
        player: Player;
    }) {
        const { position, path, cost, turns, lastDirection, costs, queue, speed } = params;
        const neighbors = this.getNeighbors(position);

        for (const neighbor of neighbors) {
            if (!this.isValidMove(grid, neighbor.position, params.player)) continue;

            const neighborTileCost = TILE_COST.get(grid.board[neighbor.position.x][neighbor.position.y].tile) ?? 0;
            const newCost = cost + neighborTileCost;

            if (newCost > speed) continue;

            const costKey = `${neighbor.position.x},${neighbor.position.y}`;
            const newTurns = lastDirection && lastDirection !== neighbor.direction ? turns + 1 : turns;

            if (!costs.has(costKey) || newCost < (costs.get(costKey) ?? Infinity)) {
                costs.set(costKey, newCost);
                queue.push({
                    position: neighbor.position,
                    cost: newCost,
                    path: {
                        positions: [...path.positions, position],
                        cost: newCost,
                        turns: newTurns
                    },
                    turns: newTurns,
                    lastDirection: neighbor.direction
                });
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

    private isValidMove(grid: Grid, position: Position, player: Player): boolean {
        // Check bounds
        if (position.x < 0 || position.y < 0 || position.x >= grid.gridSize || position.y >= grid.gridSize) {
            return false;
        }

        const cell = grid.board[position.x][position.y];

        // Check for walls, doors, and other players
        return (
            cell.tile !== TileTypes.WALL &&
            cell.tile !== TileTypes.DOOR &&
            (!cell.player || cell.player.id === player.id) // Allow moving to own position
        );
    }

    private getNextTile(queue: QueueItem[]): QueueItem | undefined {
        // Sort by cost, then path length, then turns
        queue.sort((a, b) => a.cost - b.cost || a.path.positions.length - b.path.positions.length || a.turns - b.turns);
        return queue.shift();
    }

    private getBestPath(allPaths: Path[], reachableTiles: Position[]): PathfindingResult {
        if (allPaths.length > 0) {
            // Find the path with lowest cost, then shortest length, then fewest turns
            allPaths.sort((a, b) => a.cost - b.cost || a.positions.length - b.positions.length || a.turns - b.turns);
            return { path: allPaths[0], reachableTiles };
        }
        return { reachableTiles };
    }
}
