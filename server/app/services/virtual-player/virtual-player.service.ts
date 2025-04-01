import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { GridInfo } from '@app/interfaces/item-search-interface';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { TimerService } from '@app/services/time/time.service';
import { COMBAT_TIME, MOVEMENT_DELAY, TILE_COST, TURN_DELAY } from '@common/constants';
import { Actions, ItemTypes, TileTypes, VirtualPlayerTypes } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { BoardCell, Grid, Path, Player, RoomData } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import {
    ATTACK_DECISION_TIME,
    ITEM_INFO,
    MILLISECOND_MULTIPLIER,
    SeekResult,
    TAKE_ITEM_DELAY,
    THINKING_TIME,
    VirtualPath,
    VirtualSeek,
} from '@app/services/virtual-player/virtual-player-utils';
import path from 'node:path';

@Injectable()
export class VirtualPlayerService implements OnModuleInit {
    private gameLogicGateway: GameLogicGateway;

    constructor(
        private moduleRef: ModuleRef,
        private gameRoomService: GameRoomService,
        private movementService: MovementService,
        private timeService: TimerService,
        private gameModeService: GameModeService,
    ) {}

    onModuleInit() {
        this.gameLogicGateway = this.moduleRef.get(GameLogicGateway);
    }

    async turnAction(roomId: string, player: Player) {
        setTimeout(
            async () => {
                try {
                    const room = this.gameRoomService.rooms.get(roomId);
                    if (!room) return;

                    player.stats.speed = player.stats.maxSpeed;
                    const gridInfo: GridInfo = {
                        grid: room.map,
                        roomId,
                    };

                    if (player.type === VirtualPlayerTypes.DEFENSIVE) {
                        const foundItems = await this.seekDefenseItems(player, gridInfo);
                        if (!foundItems) {
                            const result = await this.seekPlayers({
                                roomId,
                                player,
                                room,
                                hasActionsLeft: true,
                                hasOpenedDoor: false,
                            });
                            if (result?.hasActionsLeft || result?.hasOpenedDoor) {
                                this.gameLogicGateway.handleEndTurn({ roomId });
                            }
                        }
                    } else {
                        const firstStep = await this.seekDirectPlayerOrItems({
                            player,
                            gridInfo,
                            room,
                            roomId,
                            hasActionsLeft: true,
                            hasOpenedDoor: false,
                        });
                        Logger.log(firstStep);
                        const finalStep = await this.seekPlayers({
                            roomId,
                            player,
                            room,
                            hasActionsLeft: firstStep.hasActionsLeft,
                            hasOpenedDoor: firstStep.hasOpenedDoor,
                        });
                        Logger.log(finalStep);
                        if (finalStep.hasActionsLeft || finalStep.hasOpenedDoor) {
                            this.gameLogicGateway.handleEndTurn({ roomId });
                        }
                    }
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

    afterCombatTurn(player: Player, roomId: string) {
        setTimeout(async () => {
            try {
                const room = this.gameRoomService.rooms.get(roomId);
                if (!room) return;

                const gridInfo: GridInfo = {
                    grid: room.map,
                    roomId,
                };

                if (player.type === VirtualPlayerTypes.DEFENSIVE) {
                    const foundItems = await this.seekDefenseItems(player, gridInfo);
                    if (!foundItems) {
                        await this.seekPlayers(
                            {
                                roomId,
                                player,
                                room,
                                hasActionsLeft: false,
                                hasOpenedDoor: false,
                            },
                            player.stats.speed,
                        );
                    }
                } else {
                    const result = await this.seekDirectPlayerOrItems({
                        player,
                        gridInfo,
                        room,
                        roomId,
                        hasActionsLeft: false,
                        hasOpenedDoor: false,
                    });
                    await this.seekPlayers({
                        roomId,
                        player,
                        room,
                        hasActionsLeft: result.hasActionsLeft,
                        hasOpenedDoor: result.hasOpenedDoor,
                    });
                }
                this.gameLogicGateway.handleEndTurn({ roomId });
            } catch (error) {
                this.gameLogicGateway.handleEndTurn({ roomId });
            }
        }, TURN_DELAY * MILLISECOND_MULTIPLIER);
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

    private getPlayerPositions(grid: Grid, excludedPlayers: string[]): Position[] {
        const positions: Position[] = [];
        for (let x = 0; x < grid.board.length; x++) {
            for (let y = 0; y < grid.board[x].length; y++) {
                const player = grid.board[x][y].player;
                if (player && !excludedPlayers.includes(player.id)) {
                    positions.push({ x, y });
                }
            }
        }
        return positions;
    }

    private getItemPositions(grid: Grid, lookingForOffensiveItems: boolean): Position[] {
        const positions: Position[] = [];

        for (let x = 0; x < grid.board.length; x++) {
            for (let y = 0; y < grid.board[x].length; y++) {
                const item = grid.board[x][y].item;
                if (!item.name || item.name.includes(ItemTypes.STARTING_POINT)) continue;
                if (ITEM_INFO.get(item.name) === lookingForOffensiveItems) {
                    positions.push({ x, y });
                }
            }
        }
        return positions;
    }

    private async seekDirectPlayerOrItems(offensiveSeek: VirtualSeek): Promise<SeekResult> {
        let result: SeekResult = {
            hasActionsLeft: offensiveSeek.hasActionsLeft,
            hasOpenedDoor: offensiveSeek.hasOpenedDoor,
        };

        if (offensiveSeek.hasActionsLeft) {
            result = await this.seekPlayers(offensiveSeek, offensiveSeek.player.stats.speed);
        }

        while (await this.seekItems(offensiveSeek.player, offensiveSeek.gridInfo, true)) {
            if (offensiveSeek.player.inventory.length > 1) {
                break;
            }
        }
        return result;
    }

    private async seekItems(player: Player, gridInfo: GridInfo, isOffensive: boolean): Promise<boolean> {
        const itemPositions = this.getItemPositions(gridInfo.grid, isOffensive);
        if (itemPositions.length === 0) {
            return false;
        }

        let pathToItem = this.findPathToExactPosition(player, gridInfo.grid, itemPositions, isOffensive ? player.stats.speed : Infinity);

        
        let moveResult = await this.moveVirtualPlayer({
            gridInfo,
            player,
            path: pathToItem,
            hasActionLeft: true,
            hasOpenedDoor: false,
        });

        if (moveResult.hasOpenedDoor) pathToItem = this.findPathToExactPosition(player, gridInfo.grid, itemPositions, isOffensive ? player.stats.speed : Infinity);
        
        moveResult = await this.moveVirtualPlayer({
            gridInfo,
            player,
            path: pathToItem,
            hasActionLeft: true,
            hasOpenedDoor: false,
        });

        if (!pathToItem || (pathToItem.positions[0] === player.position && pathToItem.positions.length === 1)) {
            return false;
        }
        return moveResult.hasActionsLeft;
    }

    private async seekDefenseItems(player: Player, gridInfo: GridInfo): Promise<boolean> {
        while (await this.seekItems(player, gridInfo, false)) {
            if (player.inventory.length > 1) {
                return true;
            }
        }
        return false;
    }

    private findNearestPath(sourcePlayer: Player, grid: Grid, targetPositions: Position[], speed: number): Path | undefined {
        if (!sourcePlayer.position || targetPositions.length === 0) return undefined;
        let nearestPath: Path | undefined;
        let shortestPathCost = Infinity;
        let shortestPathLength = Infinity;

        for (const targetPosition of targetPositions) {
            for (const approachPosition of this.getAdjacentPositions(targetPosition)) {
                if (!this.isValidPosition(approachPosition, grid)) continue;

                const pathResult = this.movementService.findPaths(
                    grid,
                    { ...sourcePlayer, stats: { ...sourcePlayer.stats, speed } },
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

    private async collectItem(gridInfo: GridInfo, itemPosition: Position, player: Player) {
        if (!player.position) return;

        await this.movementService.delay(TAKE_ITEM_DELAY);

        gridInfo.grid.board[itemPosition.x][itemPosition.y].item.name = '';

        this.gameLogicGateway.server.to(gridInfo.roomId).emit(ActiveGameEvents.PlayerStoppedMoving, {
            itemPosition,
            playerId: player.id,
            gridPosition: { x: itemPosition.x, y: itemPosition.y },
        });
    }

    private findPathToExactPosition(player: Player, grid: Grid, targetPositions: Position[], speed: number): Path | undefined {
        if (!player.position || targetPositions.length === 0) return undefined;

        let bestPath: Path | undefined;
        let lowestCost = Infinity;

        for (const target of targetPositions) {
            const pathResult = this.movementService.findPaths(grid, { ...player, stats: { ...player.stats, speed: speed ?? Infinity } }, target);

            if (pathResult.path && pathResult.path.cost < lowestCost) {
                lowestCost = pathResult.path.cost;
                bestPath = pathResult.path;
            }
        }
        return bestPath;
    }

    private async seekPlayers(offensiveSeek: VirtualSeek, speed: number = Infinity): Promise<SeekResult> {
        const excludedPlayers: string[] = offensiveSeek.room.players
            .filter(
                (playerToFind) =>
                    playerToFind.id === offensiveSeek.player.id ||
                    this.gameModeService.isPartOfTeam(offensiveSeek.player, playerToFind, offensiveSeek.room.teams),
            )
            .map((playerToFind) => playerToFind.id);

        const playerPositions = this.getPlayerPositions(offensiveSeek.room.map, excludedPlayers);
        const target = this.findNearestPath(offensiveSeek.player, offensiveSeek.room.map, playerPositions, speed);

        if (!target || target.positions.length === 0) {
            if (speed !== Infinity) {
                return {
                    hasActionsLeft: offensiveSeek.hasActionsLeft,
                    hasOpenedDoor: offensiveSeek.hasOpenedDoor,
                };
            }
            this.gameLogicGateway.handleEndTurn({ roomId: offensiveSeek.roomId });
            return {
                hasActionsLeft: false,
                hasOpenedDoor: offensiveSeek.hasOpenedDoor,
            };
        }

        const moveResult = await this.moveVirtualPlayer({
            gridInfo: {
                roomId: offensiveSeek.roomId,
                grid: offensiveSeek.room.map,
            },
            player: offensiveSeek.player,
            path: target,
            hasActionLeft: offensiveSeek.hasActionsLeft,
            hasOpenedDoor: offensiveSeek.hasOpenedDoor,
        });

        const adjacentPlayer = this.checkAdjacentPlayers(offensiveSeek.player, offensiveSeek.room);
        if (adjacentPlayer && moveResult.hasActionsLeft) {
            await this.handleCombatEncounter(offensiveSeek.roomId, offensiveSeek.player, adjacentPlayer);
            moveResult.hasActionsLeft = false;
        }

        return moveResult;
    }

    private canAffordMovement(player: Player, grid: Grid, position: Position): boolean {
        const tile = grid.board[position.x][position.y];
        const tileCost = TILE_COST.get(tile.tile) ?? 0;
        return player.stats.speed >= tileCost;
    }
    private async moveVirtualPlayer(virtualPath: VirtualPath): Promise<SeekResult> {
        const result: SeekResult = {
            hasActionsLeft: virtualPath.hasActionLeft,
            hasOpenedDoor: virtualPath.hasOpenedDoor,
        };

        for (const nextPosition of virtualPath.path.positions) {
            await this.movementService.delay(MOVEMENT_DELAY);
            const nextCell = virtualPath.gridInfo.grid.board[nextPosition.x][nextPosition.y];

            if (nextCell.tile === TileTypes.DOOR && result.hasActionsLeft) {
                await this.doorAction(virtualPath.gridInfo.roomId, nextPosition);
                virtualPath.gridInfo.grid.board[nextPosition.x][nextPosition.y] = {
                    ...nextCell,
                    tile: TileTypes.OPENED_DOOR,
                };
                result.hasOpenedDoor = true;
                result.hasActionsLeft = false;

                break;
            }

            if (!this.canAffordMovement(virtualPath.player, virtualPath.gridInfo.grid, nextPosition)) {
                break;
            }

            if (virtualPath.player.position !== nextPosition) {
                this.movementService.decreaseSpeed(virtualPath.player, virtualPath.gridInfo.grid, nextPosition);
            }

            this.emitPlayerPosition(virtualPath.gridInfo.roomId, virtualPath.player, nextPosition);
            virtualPath.player.position = nextPosition;

            if (nextCell.item?.name) {
                await this.collectItem(virtualPath.gridInfo, virtualPath.player.position, virtualPath.player);
            }
        }

        await this.movementService.delay(MOVEMENT_DELAY);
        this.emitPlayerPosition(virtualPath.gridInfo.roomId, virtualPath.player, virtualPath.player.position);

        return result;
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

    private checkAdjacentPlayers(player: Player, room: RoomData): Player | undefined {
        if (room.teams) {
            return this.checkAdjacentPositions(player.position, room.map, (pos, cell) =>
                cell.player &&
                room.players.some(
                    (playerToFind) =>
                        playerToFind.id === cell.player?.id &&
                        cell.player?.id !== player.id &&
                        !this.gameModeService.isPartOfTeam(player, cell.player, room.teams),
                )
                    ? cell.player
                    : undefined,
            );
        } else {
            return this.checkAdjacentPositions(player.position, room.map, (_, cell) =>
                cell.player && cell.player.id !== player.id ? cell.player : undefined,
            );
        }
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
