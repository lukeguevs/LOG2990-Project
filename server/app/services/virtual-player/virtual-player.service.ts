import { Injectable, OnModuleInit } from '@nestjs/common';
import { Grid, Path, Player } from '@common/interfaces';
import { Actions, TileTypes, VirtualPlayerTypes } from '@common/enums';
import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { ModuleRef } from '@nestjs/core';
import { COMBAT_TIME, MOVEMENT_DELAY, TURN_DELAY } from '@common/constants';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { Position } from '@common/types';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { ActiveGameEvents } from '@common/gateway-events';
import { TimerService } from '@app/services/time/time.service';

const MILLISECOND_MULTIPLIER = 1000;
const THINKING_TIME = 5000;

@Injectable()
export class VirtualPlayerService implements OnModuleInit {
    private gameLogicGateway: GameLogicGateway;

    constructor(
        private moduleRef: ModuleRef,
        private gameRoomService: GameRoomService,
        private movementService: MovementService,
        private timeService: TimerService,
    ) {}

    onModuleInit() {
        this.gameLogicGateway = this.moduleRef.get(GameLogicGateway);
    }

    async turnAction(roomId: string, player: Player) {
        setTimeout(
            async () => {
                try {
                    const players = this.gameRoomService.getPlayers(roomId);
                    const grid = this.gameRoomService.rooms.get(roomId).map;
                    player.stats.speed = player.stats.maxSpeed;
                    if (player.type === VirtualPlayerTypes.DEFENSIVE) {
                        // await this.seekItems(roomId, player, grid);
                        await this.seekPlayers(roomId, player, grid, players);
                    } else {
                        await this.seekPlayers(roomId, player, grid, players);
                    }

                    // this.gameLogicGateway.handleEndTurn({ roomId });
                } catch (error) {
                    this.gameLogicGateway.handleEndTurn({ roomId });
                }
            },
            TURN_DELAY * MILLISECOND_MULTIPLIER + THINKING_TIME * Math.random(),
        );
    }

    combatAnswer(virtualPlayer: Player, roomId: string) {
        setTimeout(
            () => {
                if (
                    virtualPlayer.type === VirtualPlayerTypes.DEFENSIVE &&
                    (virtualPlayer.escapeAttempts ?? 1) > 0 &&
                    virtualPlayer.stats.life !== virtualPlayer.stats.maxLife
                ) {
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
            TURN_DELAY * MILLISECOND_MULTIPLIER * Math.random() + MILLISECOND_MULTIPLIER,
        );
    }

    private findNearestPlayerPath(sourcePlayer: Player, grid: Grid): Path | undefined {
        if (!sourcePlayer.position) return undefined;

        const board = grid.board;
        const playerPositions: Position[] = [];
        for (let x = 0; x < board.length; x++) {
            for (let y = 0; y < board[x].length; y++) {
                if (board[x][y].player && board[x][y].player?.id !== sourcePlayer.id) {
                    playerPositions.push({ x, y });
                }
            }
        }

        if (playerPositions.length === 0) return undefined;

        let nearestPath: Path | undefined;
        let shortestPathCost = Infinity;
        let shortestPathLength = Infinity;

        for (const targetPosition of playerPositions) {
            const adjacentPositions = [
                { x: targetPosition.x + 1, y: targetPosition.y },
                { x: targetPosition.x - 1, y: targetPosition.y },
                { x: targetPosition.x, y: targetPosition.y + 1 },
                { x: targetPosition.x, y: targetPosition.y - 1 },
            ];

            for (const approachPosition of adjacentPositions) {
                if (approachPosition.x < 0 || approachPosition.y < 0 || approachPosition.x >= grid.gridSize || approachPosition.y >= grid.gridSize) {
                    continue;
                }

                const pathResult = this.movementService.findPaths(
                    grid,
                    {
                        ...sourcePlayer,
                        stats: { ...sourcePlayer.stats, speed: Infinity },
                    },
                    approachPosition,
                );

                if (pathResult.path && pathResult.path.cost <= shortestPathCost && pathResult.path.positions.length <= shortestPathLength) {
                    shortestPathCost = pathResult.path.cost;
                    shortestPathLength = pathResult.path.positions.length;
                    nearestPath = {
                        positions: pathResult.path.positions,
                        cost: pathResult.path.cost,
                        turns: pathResult.path.turns,
                    };
                }
            }
        }
        return nearestPath;
    }

    private async seekDoors(roomId: string, player: Player, grid: Grid): Promise<boolean> {
        const target = this.findNearestDoorPath(player, grid);
        if (target) {
            if (target.positions.length !== 0) {
                await this.moveVirtualPlayer(roomId, player, target, grid);

                const doorPosition = this.checkAdjacentDoors(player, grid);
                if (doorPosition) {
                    this.doorAction(roomId, doorPosition);
                }
            }
        }
        this.gameLogicGateway.handleEndTurn({ roomId });
        return true;
    }

    private checkAdjacentDoors(player: Player, grid: Grid): Position | undefined {
        if (!player.position) return;

        const adjacentPositions = [
            { x: player.position.x + 1, y: player.position.y },
            { x: player.position.x - 1, y: player.position.y },
            { x: player.position.x, y: player.position.y + 1 },
            { x: player.position.x, y: player.position.y - 1 },
        ];

        for (const pos of adjacentPositions) {
            if (pos.x >= 0 && pos.y >= 0 && pos.x < grid.gridSize && pos.y < grid.gridSize) {
                const cell = grid.board[pos.x][pos.y];
                if (cell.tile === TileTypes.DOOR) {
                    return { x: pos.x, y: pos.y };
                }
            }
        }
        return undefined;
    }

    private findNearestDoorPath(sourcePlayer: Player, grid: Grid): Path | undefined {
        if (!sourcePlayer.position) return;

        const board = grid.board;
        const doorPositions: Position[] = [];

        for (let x = 0; x < board.length; x++) {
            for (let y = 0; y < board[x].length; y++) {
                if (board[x][y].tile === TileTypes.DOOR) {
                    doorPositions.push({ x, y });
                }
            }
        }
        if (doorPositions.length === 0) return;

        let nearestPath: Path | undefined;
        let shortestPathCost = Infinity;
        let shortestPathLength = Infinity;

    for (const doorPosition of doorPositions) {
            const adjacentPositions = [
                { x: doorPosition.x + 1, y: doorPosition.y },
                { x: doorPosition.x - 1, y: doorPosition.y },
                { x: doorPosition.x, y: doorPosition.y + 1 },
                { x: doorPosition.x, y: doorPosition.y - 1 },
            ];
            for (const approachPosition of adjacentPositions) {
                if (approachPosition.x < 0 || approachPosition.y < 0 || approachPosition.x >= grid.gridSize || approachPosition.y >= grid.gridSize) {
                    continue;
                }

                const pathResult = this.movementService.findPaths(
                    grid,
                    {
                        ...sourcePlayer,
                        stats: { ...sourcePlayer.stats, speed: Infinity },
                    },
                    approachPosition,
                );
                if (pathResult.path && pathResult.path.cost <= shortestPathCost && pathResult.path.positions.length <= shortestPathLength) {
                    shortestPathCost = pathResult.path.cost;
                    shortestPathLength = pathResult.path.positions.length;
                    nearestPath = {
                        positions: pathResult.path.positions,
                        cost: pathResult.path.cost,
                        turns: pathResult.path.turns,
                    };
                }
            }
        }

        return nearestPath;
    }

    private async seekItems(roomId: string, player: Player, grid: Grid) {
        // if ((player.items?.length ?? 0) >= 2) return; // Stop if has enough items
        //
        // // Find nearest item (implementation depends on your game)
        // const nearestItemPosition = this.findNearestItem(player.position, grid);
        //
        // if (nearestItemPosition) {
        //     await this.movementService.moveVirtualPlayer(player, grid, nearestItemPosition);
        // } else {
        //     // No items found, move randomly
        //     await this.movementService.moveVirtualPlayer(player, grid);
        // }
    }

    private async seekPlayers(roomId: string, player: Player, grid: Grid, players: Player[]) {
        const target = this.findNearestPlayerPath(player, grid);
        if (target) {
            if (target.positions.length !== 0) {
                await this.moveVirtualPlayer(roomId, player, target, grid);

                const adjacentPlayer = this.checkAdjacentPlayers(player, grid, players);
                if (adjacentPlayer) {
                    this.timeService.stopTimer({ roomId, isCombat: true });
                    this.combatAction(roomId, player, adjacentPlayer);
                    this.timeService.startTimer(
                        {
                            roomId,
                            startValue: COMBAT_TIME,
                            isCombat: true,
                        },
                        this.gameLogicGateway.server,
                    );
                } else {
                    this.gameLogicGateway.handleEndTurn({ roomId });
                }
            } else {
                this.gameLogicGateway.handleEndTurn({ roomId });
            }
        } else {
            await this.seekDoors(roomId, player, grid);
        }
    }

    private async moveVirtualPlayer(roomId: string, player: Player, path: Path, grid: Grid) {
        for (const nextPosition of path.positions) {
            this.movementService.decreaseSpeed(player, grid, nextPosition);
            if (player.stats.speed > 0) {
                await this.movementService.delay(MOVEMENT_DELAY);
                this.gameLogicGateway.server.to(roomId).emit(ActiveGameEvents.PlayerNextPosition, {
                    player,
                    nextPosition,
                });
                player.position = nextPosition;
            }
        }
    }

    private combatAction(roomId: string, attacker: Player, defender: Player) {
        this.gameLogicGateway.handlePlayerAction({
            roomId,
            playerId: attacker.id,
            target: defender,
            action: Actions.ATTACK,
        });
    }

    private doorAction(roomId: string, doorPosition: Position) {
        this.gameLogicGateway.handleDoorToggle({ roomId, position: doorPosition, isOpened: true });
    }

    private findNearestItem(currentPosition: Position, grid: Grid): Position | null {
        // Implement item finding logic based on your game
        // This should return the position of the nearest item
        return null;
    }

    private checkAdjacentPlayers(player: Player, grid: Grid, players: Player[]): Player | undefined {
        if (!player.position) return;

        const adjacentPositions = [
            { x: player.position.x + 1, y: player.position.y },
            { x: player.position.x - 1, y: player.position.y },
            { x: player.position.x, y: player.position.y + 1 },
            { x: player.position.x, y: player.position.y - 1 },
        ];

        for (const pos of adjacentPositions) {
            if (pos.x >= 0 && pos.y >= 0 && pos.x < grid.gridSize && pos.y < grid.gridSize) {
                const cell = grid.board[pos.x][pos.y];
                if (cell.player && players.some((p) => p.id === cell.player?.id)) {
                    return cell.player;
                }
            }
        }
        return;
    }
}
