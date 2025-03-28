import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { BoardCell, Grid, ItemCell, Path, Player } from '@common/interfaces';
import { Actions, TileTypes, VirtualPlayerTypes } from '@common/enums';
import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { ModuleRef } from '@nestjs/core';
import { COMBAT_TIME, MOVEMENT_DELAY, TILE_COST, TURN_DELAY } from '@common/constants';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { Position } from '@common/types';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { ActiveGameEvents } from '@common/gateway-events';
import { TimerService } from '@app/services/time/time.service';

const MILLISECOND_MULTIPLIER = 1000;
const THINKING_TIME = 8000;
const ATTACK_DECISION_TIME = 200;

@Injectable()
export class VirtualPlayerService implements OnModuleInit {
    private gameLogicGateway: GameLogicGateway;

    constructor(
        private moduleRef: ModuleRef,
        private gameRoomService: GameRoomService,
        private movementService: MovementService,
        private timeService: TimerService,
        private logger: Logger,
    ) {}

    onModuleInit() {
        this.gameLogicGateway = this.moduleRef.get(GameLogicGateway);
    }

    async turnAction(roomId: string, player: Player) {
        setTimeout(async () => {
            try {
                const players = this.gameRoomService.getPlayers(roomId);
                const grid = this.gameRoomService.rooms.get(roomId).map;
                player.stats.speed = player.stats.maxSpeed;
                
                if (player.type === VirtualPlayerTypes.DEFENSIVE) {
                    const foundItems = await this.seekDefenseItems(roomId, player, grid);
                    if (!foundItems) {
                        await this.seekPlayers(roomId, player, grid, players);
                    }
                } else {
                    await this.seekPlayers(roomId, player, grid, players);
                }
            } catch (error) {
                this.gameLogicGateway.handleEndTurn({ roomId });
            }
        },
        // TURN_DELAY * MILLISECOND_MULTIPLIER + THINKING_TIME * Math.random(),
        1000);
    }

    combatAnswer(virtualPlayer: Player, roomId: string) {
        setTimeout(
            () => {
                if (this.shouldEscape(virtualPlayer)) {
                    this.gameLogicGateway.handleCombatAction({
                        playerId: virtualPlayer.id,
                        action: Actions.ESCAPE,
                        roomId,
                    });
                } else {
                    this.gameLogicGateway.handleCombatAction({
                        playerId: virtualPlayer.id,
                        action: Actions.ATTACK,
                        roomId,
                    });
                }
            },
            TURN_DELAY * MILLISECOND_MULTIPLIER * Math.random() + ATTACK_DECISION_TIME,
        );
    }

    private getAdjacentPositions(position: Position): Position[] {
        return [
            { x: position.x + 1, y: position.y },
            { x: position.x - 1, y: position.y },
            { x: position.x, y: position.y + 1 },
            { x: position.x, y: position.y - 1 },
        ];
    }

    private isValidPosition(pos: Position, grid: Grid): boolean {
        return pos.x >= 0 && pos.y >= 0 && pos.x < grid.gridSize && pos.y < grid.gridSize;
    }

    private getPlayerPositions(grid: Grid, excludePlayerId: string): Position[] {
        const positions: Position[] = [];
        for (let x = 0; x < grid.board.length; x++) {
            for (let y = 0; y < grid.board[x].length; y++) {
                if (grid.board[x][y].player && grid.board[x][y].player?.id !== excludePlayerId) {
                    positions.push({ x, y });
                }
            }
        }
        return positions;
    }

    private getItemPositions(grid: Grid) {
        const positions: Position[] = [];
        for (let x = 0; x < grid.board.length; x++) {
            for (let y = 0; y < grid.board[x].length; y++) {
                if (grid.board[x][y].item.name && grid.board[x][y].item.description) {
                    positions.push({ x, y });
                }
            }
        }
        return positions;
    }

    private async seekDefenseItems(roomId: string, player: Player, grid: Grid): Promise<boolean> {
        const itemPositions = this.getItemPositions(grid);
        
        if (itemPositions.length === 0) {
            return false;
        }
    
        const pathToItem = this.findPathToExactPosition(player, grid, itemPositions);
        this.logger.log(JSON.stringify(pathToItem));
        
        if (!pathToItem) {
            return false;
        }
    
        await this.moveVirtualPlayer(roomId, player, pathToItem, grid);
        
        if (player.position && grid.board[player.position.x][player.position.y].item.name) {
            await this.collectItem(roomId, player, grid);
        }
        
        return true;
    }

    private findNearestPath(sourcePlayer: Player, grid: Grid, targetPositions: Position[]): Path | undefined {
        if (!sourcePlayer.position || targetPositions.length === 0) return undefined;
        let nearestPath: Path | undefined;
        let shortestPathCost = Infinity;
        let shortestPathLength = Infinity;

        for (const targetPosition of targetPositions) {
            for (const approachPosition of this.getAdjacentPositions(targetPosition)) {
                if (!this.isValidPosition(approachPosition, grid)) continue;

                const pathResult = this.movementService.findPaths(
                    grid,
                    { ...sourcePlayer, stats: { ...sourcePlayer.stats, speed: Infinity } },
                    approachPosition,
                );

                if (pathResult.path && pathResult.path.cost <= shortestPathCost && pathResult.path.positions.length <= shortestPathLength) {
                    shortestPathCost = pathResult.path.cost;
                    shortestPathLength = pathResult.path.positions.length;
                    nearestPath = pathResult.path;
                }
            }
        }
        return nearestPath;
    }

    private async collectItem(roomId: string, player: Player, grid: Grid) {
        if (!player.position) return;
        
        const cell = grid.board[player.position.x][player.position.y];
        if (!cell.item.name) return;
        
        await this.movementService.delay(2000);
        
        cell.item = { name: '', description: '' };
        
        this.gameLogicGateway.server.to(roomId).emit(ActiveGameEvents.ItemPickedUp, {
            position: player.position,
            playerId: player.id
        });
    }
        
    private findPathToExactPosition(
        player: Player,
        grid: Grid,
        targetPositions: Position[]
    ): Path | undefined {
        if (!player.position || targetPositions.length === 0) return undefined;
        
        let bestPath: Path | undefined;
        let lowestCost = Infinity;

        for (const target of targetPositions) {
            const pathResult = this.movementService.findPaths(
                grid,
                { ...player, stats: { ...player.stats, speed: Infinity } },
                target
            );

            if (pathResult.path && pathResult.path.cost < lowestCost) {
                lowestCost = pathResult.path.cost;
                bestPath = pathResult.path;
            }
        }
        
        return bestPath;
    }

    private async seekPlayers(roomId: string, player: Player, originalGrid: Grid, players: Player[]) {
        const playerPositions = this.getPlayerPositions(originalGrid, player.id);
        const target = this.findNearestPath(player, originalGrid, playerPositions);

        if (!target || target.positions.length === 0) {
            this.gameLogicGateway.handleEndTurn({ roomId });
            return;
        }

        const hasActionLeft = await this.moveVirtualPlayer(roomId, player, target, originalGrid);

        const adjacentPlayer = this.checkAdjacentPlayers(player, originalGrid, players);
        if (adjacentPlayer && hasActionLeft) {
            await this.handleCombatEncounter(roomId, player, adjacentPlayer);
        } else {
            this.gameLogicGateway.handleEndTurn({ roomId });
        }
    }

    private canAffordMovement(player: Player, grid: Grid, position: Position): boolean {
        const tile = grid.board[position.x][position.y];
        const tileCost = TILE_COST.get(tile.tile) ?? 0;
        return player.stats.speed >= tileCost;
    }
    private async moveVirtualPlayer(roomId: string, player: Player, path: Path, grid: Grid) {
        let hasActionLeft = true;
        for (const nextPosition of path.positions) {
            await this.movementService.delay(MOVEMENT_DELAY);
            const nextCell = grid.board[nextPosition.x][nextPosition.y];

            if (nextCell.tile === TileTypes.DOOR) {
                await this.doorAction(roomId, nextPosition);
                grid.board[nextPosition.x][nextPosition.y] = {
                    ...nextCell,
                    tile: TileTypes.OPENED_DOOR,
                };
                hasActionLeft = false;
            }
            if (player.position.x === nextPosition.x && 
                player.position.y === nextPosition.y && 
                nextCell.item.name && 
                player.type === VirtualPlayerTypes.DEFENSIVE) {
                
                await this.collectItem(roomId, player, grid);
                
                const foundNextItem = await this.seekDefenseItems(roomId, player, grid);
                return foundNextItem ? true : hasActionLeft;
            }

            if (!this.canAffordMovement(player, grid, nextPosition)) {
                break;
            }
            if (player.position !== nextPosition) {
                this.movementService.decreaseSpeed(player, grid, nextPosition);
            }
            this.emitPlayerPosition(roomId, player, nextPosition);
            player.position = nextPosition;
        }
        await this.movementService.delay(MOVEMENT_DELAY);
        this.emitPlayerPosition(roomId, player, player.position);
        return hasActionLeft;
    }
    private emitPlayerPosition(roomId: string, player: Player, position: Position) {
        this.gameLogicGateway.server.to(roomId).emit(ActiveGameEvents.PlayerNextPosition, {
            player,
            nextPosition: position,
        });
    }

    private async handleCombatEncounter(roomId: string, attacker: Player, defender: Player) {
        this.timeService.stopTimer({ roomId, isCombat: true });
        await this.movementService.delay(TURN_DELAY * MILLISECOND_MULTIPLIER);
        this.combatAction(roomId, attacker, defender);
        this.timeService.startTimer({ roomId, startValue: COMBAT_TIME, isCombat: true }, this.gameLogicGateway.server);
    }

    private combatAction(roomId: string, attacker: Player, defender: Player) {
        this.gameLogicGateway.handlePlayerAction({
            roomId,
            playerId: attacker.id,
            target: defender,
            action: Actions.ATTACK,
        });
    }

    private async doorAction(roomId: string, doorPosition: Position) {
        await this.movementService.delay(TURN_DELAY * MILLISECOND_MULTIPLIER);
        this.gameLogicGateway.handleDoorToggle({ roomId, position: doorPosition, isOpened: true });
    }

    private checkAdjacentPlayers(player: Player, grid: Grid, players: Player[]): Player | undefined {
        return this.checkAdjacentPositions(player.position, grid, (pos, cell) =>
            cell.player && players.some((playerToFind) => playerToFind.id === cell.player?.id && cell.player?.id !== player.id)
                ? cell.player
                : undefined,
        );
    }

    private checkAdjacentPositions<T>(
        position: Position | undefined,
        grid: Grid,
        callback: (pos: Position, cell: BoardCell) => T | undefined,
    ): T | undefined {
        if (!position) return undefined;

        for (const pos of this.getAdjacentPositions(position)) {
            if (this.isValidPosition(pos, grid)) {
                const result = callback(pos, grid.board[pos.x][pos.y]);
                if (result) return result;
            }
        }
        return undefined;
    }

    private shouldEscape(player: Player): boolean {
        return player.type === VirtualPlayerTypes.DEFENSIVE && (player.escapeAttempts ?? 1) > 0 && player.stats.life !== player.stats.maxLife;
    }
}
