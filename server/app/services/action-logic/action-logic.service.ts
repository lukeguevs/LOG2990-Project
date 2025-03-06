import { GameState, Grid, Player, Position, Neighbor, ProcessNeighborsParams, AddToQueueParams } from '@common/interfaces';
import { Injectable } from '@nestjs/common';
import { TileTypes, TILE_COST } from '@common/constants';

const ESCAPE_PERCENTAGE = 0.3;

@Injectable()
export class GameService {
    private gameState: GameState = { players: [], activePlayerId: '', doors: [] };

    initGame(players: Player[]) {
        this.gameState.players = players;
    }

    processPlayerAction(playerId: string, action: string, targetPosition?: { x: number; y: number }) {
        if (this.gameState.activePlayerId !== playerId) return { error: 'Not your turn' };

        const player = this.gameState.players.find((p) => p.id === playerId);
        if (!player) return { error: 'Player not found' };

        switch (action) {
            case 'openDoor':
                return this.handleOpenDoor(targetPosition);

            case 'closeDoor':
                return this.handleCloseDoor(targetPosition);

            case 'startCombat':
                return this.handleStartCombat(playerId, targetPosition);

            default:
                return this.gameState;
        }
    }

    handleOpenDoor(targetPosition?: { x: number; y: number }) {
        if (!targetPosition) return { error: 'Target position is required' };

        const door = this.gameState.doors.find((d) => d.position.x === targetPosition.x && d.position.y === targetPosition.y);
        if (door && door.state === 'closed') {
            door.state = 'open';
            return { success: 'Door opened', gameState: this.gameState };
        } else {
            return { error: 'No door at this position or already open' };
        }
    }

    handleCloseDoor(targetPosition?: { x: number; y: number }) {
        if (!targetPosition) return { error: 'Target position is required' };

        const door = this.gameState.doors.find((d) => d.position.x === targetPosition.x && d.position.y === targetPosition.y);
        if (door && door.state === 'open') {
            const playersAtDoor = this.gameState.players.filter((p) => p.position.x === targetPosition.x && p.position.y === targetPosition.y);
            if (playersAtDoor.length === 0) {
                door.state = 'closed';
                return { success: 'Door closed', gameState: this.gameState };
            } else {
                return { error: 'Cannot close door, players are on this tile' };
            }
        } else {
            return { error: 'No open door at this position' };
        }
    }

    handleStartCombat(playerId: string, targetPosition?: { x: number; y: number }) {
        if (!targetPosition) return { error: 'Target position is required' };

        const enemy = this.gameState.players.find((p) => p.position.x === targetPosition.x && p.position.y === targetPosition.y);
        if (enemy && enemy.id !== playerId) {
            this.startCombat(playerId, enemy.id);
            return { success: 'Combat started', gameState: this.gameState };
        } else {
            return { error: 'No adjacent enemy found' };
        }
    }

    startCombat(attackerId: string, defenderId: string) {
        const attacker = this.gameState.players.find((p) => p.id === attackerId);
        const defender = this.gameState.players.find((p) => p.id === defenderId);

        if (!attacker || !defender) return { error: 'Combatants not found' };

        if (!this.gameState.combat?.escapeAttempts) {
            this.gameState.combat.escapeAttempts = {};
        }

        const firstTurnPlayer =
            attacker.stats.speed > defender.stats.speed || (attacker.stats.speed === defender.stats.speed && attackerId === attackerId)
                ? attackerId
                : defenderId;

        this.gameState.combat = {
            attacker: attackerId,
            defender: defenderId,
            turn: firstTurnPlayer,
            initialStats: {
                attacker: { life: attacker.stats.life },
                defender: { life: defender.stats.life },
            },
            escapeAttempts: this.gameState.combat.escapeAttempts,
        };

        return { success: 'Combat started', gameState: this.gameState };
    }

    processCombatAction(playerId: string, action: 'attack' | 'escape') {
        const combat = this.gameState.combat;
        if (!combat || combat.turn !== playerId) return { error: 'Not your turn' };

        const attacker = this.gameState.players.find((p) => p.id === combat.attacker);
        const defender = this.gameState.players.find((p) => p.id === combat.defender);
        if (!attacker || !defender) return { error: 'Combatants not found' };

        if (action === 'attack') {
            const attackResult = this.attack(attacker, defender);
            if (attackResult.success) {
                defender.stats.life -= attackResult.damage;
                if (defender.stats.life <= 0) {
                    this.endCombat(attacker.id, defender.id);
                    attacker.victories += 1;
                    return { success: 'Attack succeeded, player defeated', gameState: this.gameState };
                }
            }
        } else if (action === 'escape') {
            const escapeCount = combat.escapeAttempts[playerId] || 0;
            if (escapeCount >= 2) {
                return { error: 'Escape attempts exceeded, try again next combat' };
            }

            const escapeResult = this.escape();
            if (escapeResult.success) {
                combat.escapeAttempts[playerId] = escapeCount + 1;

                this.endCombat(null, null);
                return { success: 'Escape succeeded', gameState: this.gameState };
            } else {
                return { error: 'Escape failed' };
            }
        }

        this.gameState.combat.turn = combat.turn === attacker.id ? defender.id : attacker.id;
        return this.gameState;
    }

    attack(attacker: Player, defender: Player) {
        const attackValue = attacker.stats.attack;
        const defenseValue = defender.stats.defense;
        const damage = attackValue - defenseValue;
        return damage > 0 ? { success: true, damage } : { success: false };
    }

    escape() {
        const escapeChance = Math.random() < ESCAPE_PERCENTAGE;
        return escapeChance ? { success: true } : { success: false };
    }

    endCombat(winnerId: string | null, loserId: string | null) {
        if (this.gameState.combat && winnerId && loserId) {
            const winner = this.gameState.players.find((p) => p.id === winnerId);
            const loser = this.gameState.players.find((p) => p.id === loserId);

            if (winner && loser) {
                const initialAttackerLife = this.gameState.combat.initialStats.attacker.life;
                const initialDefenderLife = this.gameState.combat.initialStats.defender.life;

                winner.stats.life = initialAttackerLife;
                loser.stats.life = initialDefenderLife;
            }
        }
        this.gameState.combat = undefined;
    }

    async getShortestPath(grid: Grid, player: Player, target: Position): Promise<Position[]> {
        if (!grid) throw new Error('Invalid grid data');
        if (!player || !player.position) throw new Error('Invalid player data');
        const path = this.findPaths(grid, player, target).path || [];

        return path;
    }

    private isValidMove(grid: Grid, position: Position): boolean {
        return (
            position.x >= 0 &&
            position.y >= 0 &&
            position.x < grid.gridSize &&
            position.y < grid.gridSize &&
            grid.board[position.x][position.y].tile !== TileTypes.WALL &&
            grid.board[position.x][position.y].tile !== TileTypes.DOOR &&
            !grid.board[position.x][position.y].player
        );
    }

    private isPlayerValid(player: Player): boolean {
        return !!player.position && player.stats?.speed !== undefined && player.stats?.speed >= 0;
    }

    private initializeQueue(
        queue: { position: Position; cost: number; path: Position[]; turns: number; lastDirection?: string }[],
        player: Player,
    ): void {
        if (!player.position) return;
        queue.push({ position: player.position, cost: 0, path: [], turns: 0, lastDirection: '' });
    }

    private isTileVisited(visited: Set<string>, position: Position): boolean {
        return visited.has(`${position.x},${position.y}`);
    }

    private isTargetPosition(position: Position, target?: Position): boolean {
        return target?.x === position.x && target?.y === position.y;
    }

    private getBestPath(
        allPaths: { path: Position[]; cost: number; turns: number }[],
        reachableTiles: Position[],
    ): { path?: Position[]; reachableTiles: Position[] } {
        if (allPaths.length > 0) {
            allPaths.sort((a, b) => a.cost - b.cost || a.path.length - b.path.length || a.turns - b.turns);
            return { path: allPaths[0].path, reachableTiles };
        }
        return { reachableTiles };
    }

    private getNextTile(
        queue: { position: Position; cost: number; path: Position[]; turns: number; lastDirection?: string }[],
    ): { position: Position; cost: number; path: Position[]; turns: number; lastDirection?: string } | null {
        if (queue.length === 0) return null;
        queue.sort((a, b) => a.cost - b.cost || a.path.length - b.path.length || a.turns - b.turns);
        return queue.shift() || null;
    }

    private findPaths(grid: Grid, player: Player, target?: Position): { path?: Position[]; reachableTiles: Position[] } {
        if (!this.isPlayerValid(player)) return { reachableTiles: [] };

        const maxSpeed = player.stats?.speed ?? 0;

        const queue: { position: Position; cost: number; path: Position[]; turns: number; lastDirection?: string }[] = [];
        const costs: Map<string, number> = new Map();
        const visited = new Set<string>();
        const reachableTiles: Position[] = [];
        const allPaths: { path: Position[]; cost: number; turns: number }[] = [];

        this.initializeQueue(queue, player);

        while (queue.length) {
            const current = this.getNextTile(queue);
            if (!current) continue;

            const { position, cost, path, turns, lastDirection } = current;

            if (this.isTileVisited(visited, position)) continue;
            visited.add(`${position.x},${position.y}`);

            reachableTiles.push(position);

            if (this.isTargetPosition(position, target)) {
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

        return this.getBestPath(allPaths, reachableTiles);
    }

    private processNeighbors(params: ProcessNeighborsParams) {
        const { grid, position, path, cost, turns, lastDirection, costs, queue, maxSpeed } = params;

        const neighbors = this.getNeighbors(position);

        for (const neighbor of neighbors) {
            if (this.shouldSkipNeighbor(grid, neighbor)) continue;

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
            { position: { x: position.x + 1, y: position.y }, direction: 'right' },
            { position: { x: position.x - 1, y: position.y }, direction: 'left' },
            { position: { x: position.x, y: position.y + 1 }, direction: 'up' },
            { position: { x: position.x, y: position.y - 1 }, direction: 'down' },
        ];
    }

    private shouldSkipNeighbor(grid: Grid, neighbor: Neighbor): boolean {
        return !this.isValidMove(grid, neighbor.position);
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
            path: [...path, { x: neighbor.position.x, y: neighbor.position.y }],
            turns: newTurns,
            lastDirection: direction,
        });
    }
}
