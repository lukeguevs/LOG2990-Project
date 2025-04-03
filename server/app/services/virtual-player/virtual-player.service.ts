import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { GridInfo } from '@app/interfaces/item-search-interface';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { TimerService } from '@app/services/time/time.service';
import { MOVEMENT_DELAY, TILE_COST, TURN_DELAY } from '@common/constants';
import { Actions, GameModes, ItemId, ItemTypes, TileTypes, VirtualPlayerTypes } from '@common/enums';
import { ActiveGameEvents, CTFEvents } from '@common/gateway-events';
import { BoardCell, Grid, Item, Path, Player, RoomData } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import {
    ATTACK_DECISION_TIME,
    ITEM_INFO,
    MILLISECOND_MULTIPLIER,
    TAKE_ITEM_DELAY,
    THINKING_TIME,
    VirtualPath,
    VirtualSeek,
} from '@app/services/virtual-player/virtual-player-utils';
import { createItem } from '@common/shared-utils';
import { EndGameService } from '@app/services/active-game/active-game.service';

@Injectable()
export class VirtualPlayerService implements OnModuleInit {
    private gameLogicGateway: GameLogicGateway;

    constructor(
        private moduleRef: ModuleRef,
        private gameRoomService: GameRoomService,
        private movementService: MovementService,
        private timeService: TimerService,
        private gameModeService: GameModeService,
        private endGameService: EndGameService,
    ) {}

    onModuleInit() {
        this.gameLogicGateway = this.moduleRef.get(GameLogicGateway);
    }

    turnAction(roomId: string, player: Player) {
        setTimeout(
            async () => {
                try {
                    const room = this.gameRoomService.rooms.get(roomId);
                    if (!room) return;
                    room.map.board[player.position.x][player.position.y].player = undefined;
                    player.stats.speed = player.stats.maxSpeed;
                    player.inventory = player.inventory ?? [];
                    const gridInfo: GridInfo = {
                        grid: room.map,
                        roomId,
                    };
                    player.seekResult = { hasActionsLeft: true, hasOpenedDoor: false };
                    if (!(await this.captureTheFlagSequence(room, player, gridInfo))) await this.virtualPlayerTurnSequence(player, gridInfo, room);
                } catch (error) {
                    this.gameLogicGateway.handleEndTurn({ roomId });
                }
            },
            TURN_DELAY * MILLISECOND_MULTIPLIER + THINKING_TIME * (1 + Math.random()),
        );
    }

    combatAnswer(virtualPlayer: Player, roomId: string) {
        setTimeout(
            async () => {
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
                player.seekResult.hasActionsLeft = false;
                player.seekResult.hasOpenedDoor = true;
                if (!(await this.captureTheFlagSequence(room, player, gridInfo))) {
                    await this.virtualPlayerTurnSequence(player, gridInfo, room);
                }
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
                if (item.name.includes(ItemTypes.FLAG)) {
                    return [{ x, y }];
                }
                if (ITEM_INFO.get(item.name) === lookingForOffensiveItems) {
                    positions.push({ x, y });
                }
            }
        }
        return positions;
    }

    private async seekDirectPlayerOrItems(offensiveSeek: VirtualSeek) {
        if (offensiveSeek.player.seekResult.hasActionsLeft) {
            if (await this.seekPlayers(offensiveSeek, offensiveSeek.player.stats.speed)) {
                return;
            }
        }
        while (await this.seekItems(offensiveSeek.player, offensiveSeek.gridInfo, true)) {
            if (offensiveSeek.player.inventory.length > 1) {
                break;
            }
        }
        return;
    }

    private async seekItems(player: Player, gridInfo: GridInfo, isOffensive: boolean, isLookingForFlag?: boolean): Promise<boolean> {
        if (player.stats.speed === 0) return false;
        const itemPositions = this.getItemPositions(gridInfo.grid, isOffensive);
        if (!itemPositions) {
            return false;
        }
        const pathToItem = this.findPathToExactPosition(player, gridInfo.grid, itemPositions, isLookingForFlag);
        if (!pathToItem) {
            return false;
        }

        return !(await this.moveVirtualPlayer({
            gridInfo,
            player,
            path: pathToItem,
        }));
    }

    private async seekDefenseItems(player: Player, gridInfo: GridInfo): Promise<boolean> {
        if (player.inventory.length === 2) return true;
        while (await this.seekItems(player, gridInfo, false)) {
            if (player.inventory.length > 1) {
                return true;
            }
        }
        while (await this.seekItems(player, gridInfo, true)) {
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

        if (gridInfo.grid.board[itemPosition.x][itemPosition.y].item.name.includes(ItemTypes.FLAG)) {
            this.gameModeService.flagTaken({ roomId: gridInfo.roomId, flagHolderId: player.id });
            this.gameLogicGateway.server.to(gridInfo.roomId).emit(CTFEvents.FlagTaken, { flagHolder: player });
        }

        const item = createItem(
            gridInfo.grid.board[itemPosition.x][itemPosition.y].item.name as ItemId,
            gridInfo.grid.board[itemPosition.x][itemPosition.y].item.description,
        );

        const droppedItem = await this.addItem(player, item);

        if (!droppedItem) {
            gridInfo.grid.board[itemPosition.x][itemPosition.y].item.name = '';
            gridInfo.grid.board[itemPosition.x][itemPosition.y].item.description = '';

            this.gameLogicGateway.server.to(gridInfo.roomId).emit(ActiveGameEvents.ItemPickedUp, {
                item: droppedItem,
                itemPosition,
                playerId: player.id,
                gridPosition: { x: itemPosition.x, y: itemPosition.y },
            });
        } else {
            gridInfo.grid.board[itemPosition.x][itemPosition.y].item.name = droppedItem.id;
            gridInfo.grid.board[itemPosition.x][itemPosition.y].item.description = droppedItem.tooltip;
            this.gameLogicGateway.server.to(gridInfo.roomId).emit(ActiveGameEvents.ItemUpdate, {
                item: droppedItem,
                playerId: player.id,
                roomId: gridInfo.roomId,
            });
        }
    }
    private async addItem(player: Player, item: Item): Promise<Item | undefined> {
        player.inventory.push(item);
        if (player.inventory.length <= 2) return undefined;
        let droppedItem = player.inventory.reverse().pop();
        if (droppedItem.id === ItemId.ITEM_FLAG) {
            droppedItem = player.inventory.pop();
        }
        player.inventory.reverse();
        return droppedItem;
    }

    private findPathToExactPosition(player: Player, grid: Grid, targetPositions: Position[], isLookingForFlag?: boolean): Path | undefined {
        if (!player.position || targetPositions.length === 0) return undefined;
        let bestPath: Path | undefined;
        let lowestCost = Infinity;
        for (const target of targetPositions) {
            const pathResult = this.movementService.findPaths(
                grid,
                {
                    ...player,
                    stats: {
                        ...player.stats,
                        speed: player.type === VirtualPlayerTypes.DEFENSIVE || isLookingForFlag ? Infinity : player.stats.speed,
                    },
                },
                target,
            );
            if (pathResult.path && pathResult.path.cost < lowestCost) {
                lowestCost = pathResult.path.cost;
                bestPath = pathResult.path;
            }
        }
        return bestPath;
    }

    private async seekPlayers(offensiveSeek: VirtualSeek, speed: number = Infinity) {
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
                return;
            }
            this.gameLogicGateway.handleEndTurn({ roomId: offensiveSeek.roomId });
            return;
        }

        await this.moveVirtualPlayer({
            gridInfo: {
                roomId: offensiveSeek.roomId,
                grid: offensiveSeek.room.map,
            },
            player: offensiveSeek.player,
            path: target,
        });

        const adjacentPlayer = this.checkAdjacentPlayers(offensiveSeek.player, offensiveSeek.room);
        if (adjacentPlayer && offensiveSeek.player.seekResult.hasActionsLeft) {
            await this.handleCombatEncounter(offensiveSeek.roomId, offensiveSeek.player, adjacentPlayer);
            offensiveSeek.player.seekResult.hasActionsLeft = false;
            return true;
        }

        return;
    }

    private canAffordMovement(player: Player, grid: Grid, position: Position): boolean {
        const tile = grid.board[position.x][position.y];
        const tileCost = TILE_COST.get(tile.tile) ?? 0;
        return player.stats.speed >= tileCost;
    }

    private async moveVirtualPlayer(virtualPath: VirtualPath) {
        const room = this.gameRoomService.rooms.get(virtualPath.gridInfo.roomId);
        const playerRef = room?.players.find((currentPlayer) => currentPlayer.id === virtualPath.player.id);
        for (const nextPosition of virtualPath.path.positions) {
            await this.movementService.delay(MOVEMENT_DELAY);
            const nextCell = virtualPath.gridInfo.grid.board[nextPosition.x][nextPosition.y];

            if (nextCell.tile === TileTypes.DOOR) {
                virtualPath.player.seekResult.hasOpenedDoor = true;
                if (virtualPath.player.seekResult.hasActionsLeft) {
                    await this.doorAction(virtualPath.gridInfo.roomId, nextPosition);
                    virtualPath.gridInfo.grid.board[nextPosition.x][nextPosition.y] = {
                        ...nextCell,
                        tile: TileTypes.OPENED_DOOR,
                    };
                    virtualPath.player.seekResult.hasActionsLeft = false;
                } else {
                    return true;
                }
            }

            if (!this.canAffordMovement(virtualPath.player, virtualPath.gridInfo.grid, nextPosition)) {
                break;
            }
            this.endGameService.setTilesVisitedPercentage(room, playerRef, nextPosition, virtualPath.gridInfo.grid);
            if (virtualPath.player.position !== nextPosition) {
                this.movementService.decreaseSpeed(virtualPath.player, virtualPath.gridInfo.grid, nextPosition);
            }
            this.emitPlayerPosition(virtualPath.gridInfo.roomId, virtualPath.player, nextPosition);
            virtualPath.player.position = nextPosition;
            if (nextCell.item?.name && !nextCell.item.name.includes(ItemTypes.STARTING_POINT)) {
                playerRef.playerStats.nItemsCollected = (playerRef.playerStats.nItemsCollected ?? 0) + 1;
                await this.collectItem(virtualPath.gridInfo, virtualPath.player.position, virtualPath.player);
            }
            const flagHolderId = this.gameRoomService.rooms.get(virtualPath.gridInfo.roomId)?.flagHolderId;
            if (flagHolderId && flagHolderId === virtualPath.player.id) {
                const winningTeam = this.gameModeService.checkFlagCaptured(virtualPath.gridInfo.roomId, virtualPath.player);
                if (winningTeam) {
                    this.gameLogicGateway.server.to(virtualPath.gridInfo.roomId).emit(CTFEvents.FlagCaptured, { winningTeam });
                    return;
                }
            }
        }

        await this.movementService.delay(MOVEMENT_DELAY);
        this.emitPlayerPosition(virtualPath.gridInfo.roomId, virtualPath.player, virtualPath.player.position);

        return;
    }

    private emitPlayerPosition(roomId: string, player: Player, position: Position) {
        this.gameLogicGateway.server.to(roomId).emit(ActiveGameEvents.PlayerNextPosition, {
            player,
            nextPosition: position,
        });
    }

    private async handleCombatEncounter(roomId: string, attacker: Player, defender: Player) {
        const players = this.gameRoomService.rooms.get(roomId).players;
        const playerIndex = players.findIndex((playerToFind) => playerToFind.id === attacker.id);
        players[playerIndex] = attacker;
        this.timeService.stopTimer({ roomId, isCombat: true });
        await this.movementService.delay(TURN_DELAY * MILLISECOND_MULTIPLIER);
        this.combatAction(roomId, attacker, defender);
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
            return this.checkAdjacentPositions(player.position, room.map, (_, cell) =>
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

    private async virtualPlayerTurnSequence(player: Player, gridInfo: GridInfo, room: RoomData) {
        if (player.type === VirtualPlayerTypes.DEFENSIVE) {
            await this.defensiveSequence(player, gridInfo, room);
        } else {
            await this.aggressiveSequence(player, gridInfo, room);
        }
        if (player.seekResult.hasActionsLeft || player.seekResult.hasOpenedDoor) {
            this.gameLogicGateway.handleEndTurn({ roomId: gridInfo.roomId });
        }
    }
    private async defensiveSequence(player: Player, gridInfo: GridInfo, room: RoomData) {
        await this.seekDefenseItems(player, gridInfo);
        await this.seekPlayers({
            roomId: gridInfo.roomId,
            player,
            room,
        });
    }

    private async aggressiveSequence(player: Player, gridInfo: GridInfo, room: RoomData) {
        await this.seekDirectPlayerOrItems({
            player,
            gridInfo,
            room,
            roomId: gridInfo.roomId,
        });
        await this.seekPlayers({
            roomId: gridInfo.roomId,
            player,
            room,
        });
    }

    private async captureTheFlagSequence(room: RoomData, player: Player, gridInfo: GridInfo) {
        if (room.map.gameMode === GameModes.CTF) {
            let path: Path | undefined;
            if (!room.flagHolderId) {
                await this.seekItems(player, gridInfo, true, true);
                if (player.inventory.some((item) => item.id.includes(ItemTypes.FLAG))) {
                    path = this.findPathToExactPosition(player, room.map, [player.startingPoint], true);
                    if (!path) path = this.findNearestPath(player, room.map, [player.startingPoint], Infinity);
                    await this.moveVirtualPlayer({ gridInfo, path, player });
                    if (
                        this.getAdjacentPositions(player.position).includes(player.startingPoint) &&
                        gridInfo.grid.board[player.startingPoint.x][player.startingPoint.y].player &&
                        !this.gameModeService.isPartOfTeam(
                            player,
                            gridInfo.grid.board[player.startingPoint.x][player.startingPoint.y].player,
                            room.teams,
                        )
                    ) {
                        this.timeService.stopTimer({ roomId: gridInfo.roomId });
                        this.combatAction(gridInfo.roomId, player, gridInfo.grid.board[player.startingPoint.x][player.startingPoint.y].player);
                        return true;
                    }
                }
                if (
                    player.position.x !== player.startingPoint.x ||
                    player.position.y !== player.startingPoint.y ||
                    player.inventory.some((item) => item.id.includes(ItemTypes.FLAG))
                )
                    this.gameLogicGateway.handleEndTurn({ roomId: gridInfo.roomId });
                return true;
            } else {
                if (room.flagHolderId === player.id) {
                    path = this.findPathToExactPosition(player, room.map, [player.startingPoint], true);
                    if (!path) path = this.findNearestPath(player, room.map, [player.startingPoint], Infinity);
                    await this.moveVirtualPlayer({ gridInfo, path, player });
                    if (
                        this.getAdjacentPositions(player.position).some(
                            (position) => position.x === player.startingPoint.x && position.y === player.startingPoint.y,
                        ) &&
                        gridInfo.grid.board[player.startingPoint.x][player.startingPoint.y].player &&
                        !this.gameModeService.isPartOfTeam(
                            player,
                            gridInfo.grid.board[player.startingPoint.x][player.startingPoint.y].player,
                            room.teams,
                        )
                    ) {
                        this.timeService.stopTimer({ roomId: gridInfo.roomId });
                        this.combatAction(gridInfo.roomId, player, gridInfo.grid.board[player.startingPoint.x][player.startingPoint.y].player);
                        return true;
                    }
                    if (player.position.x !== player.startingPoint.x || player.position.y !== player.startingPoint.y)
                        this.gameLogicGateway.handleEndTurn({ roomId: gridInfo.roomId });
                    return true;
                }
                const flagHolder = room.players.find((playerToFind) => playerToFind.id === room.flagHolderId);
                if (!this.gameModeService.isPartOfTeam(player, flagHolder, room.teams)) {
                    if (player.type === VirtualPlayerTypes.DEFENSIVE) {
                        path = this.findPathToExactPosition(player, room.map, [flagHolder.startingPoint], true);
                        if (!path) path = this.findNearestPath(player, room.map, [player.startingPoint], Infinity);
                        await this.moveVirtualPlayer({ gridInfo, path, player });
                        this.gameLogicGateway.handleEndTurn({ roomId: gridInfo.roomId });
                    } else {
                        path = this.findNearestPath(player, room.map, [flagHolder.position], Infinity);
                        await this.moveVirtualPlayer({ gridInfo, path, player });
                        const adjacentPlayer = this.checkAdjacentPlayers(player, room);
                        if (adjacentPlayer && player.seekResult.hasActionsLeft) {
                            await this.handleCombatEncounter(gridInfo.roomId, player, adjacentPlayer);
                            player.seekResult.hasActionsLeft = false;
                        } else {
                            this.gameLogicGateway.handleEndTurn({ roomId: gridInfo.roomId });
                        }
                    }
                    return true;
                }
            }
        }
    }
}
