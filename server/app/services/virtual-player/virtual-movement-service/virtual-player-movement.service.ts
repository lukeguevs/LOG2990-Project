import { ITEM_INFO, MILLISECOND_MULTIPLIER, TAKE_ITEM_DELAY, VirtualPath } from '@app/services/virtual-player/virtual-player-utils';
import { MOVEMENT_DELAY, TILE_COST } from '@common/constants';
import { ItemId, ItemTypes, TileTypes, VirtualPlayerTypes } from '@common/enums';
import { ActiveGameEvents, CTFEvents } from '@common/gateway-events';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { BoardCell, Grid, Item, Path, Player } from '@common/interfaces';
import { Position } from '@common/types';
import { GridInfo } from '@app/interfaces/item-search-interface';
import { createItem, getBestPath } from '@common/shared-utils';
import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';

@Injectable()
export class VirtualMovementService implements OnModuleInit {
    private gameLogicGateway: GameLogicGateway;
    constructor(
        private gameRoomService: GameRoomService,
        private movementService: MovementService,
        private gameModeService: GameModeService,
        private moduleRef: ModuleRef,
    ) {}

    onModuleInit() {
        this.gameLogicGateway = this.moduleRef.get(GameLogicGateway);
    }
    async moveVirtualPlayer(virtualPath: VirtualPath) {
        const room = this.gameRoomService.rooms.get(virtualPath.gridInfo.roomId);
        const playerRef = this.getPlayerRef(virtualPath.player.id, virtualPath.gridInfo.roomId);
        for (const nextPosition of virtualPath.path.positions) {
            await this.delay(MOVEMENT_DELAY);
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
            this.gameModeService.setTilesVisited(room, playerRef, nextPosition);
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

        await this.delay(MOVEMENT_DELAY);
        this.emitPlayerPosition(virtualPath.gridInfo.roomId, virtualPath.player, virtualPath.player.position);

        return;
    }
    checkAdjacentPositions<T>(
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
    isValidPosition(pos: Position, grid: Grid): boolean {
        return pos.x >= 0 && pos.y >= 0 && pos.x < grid.gridSize && pos.y < grid.gridSize;
    }
    getAdjacentPositions(position: Position): Position[] {
        return [
            { x: position.x + 1, y: position.y },
            { x: position.x - 1, y: position.y },
            { x: position.x, y: position.y + 1 },
            { x: position.x, y: position.y - 1 },
        ];
    }
    findNearestPath(sourcePlayer: Player, grid: Grid, targetPositions: Position[], speed: number): Path | undefined {
        if (!sourcePlayer.position || targetPositions.length === 0) return undefined;
        const paths: Path[] = [];

        for (const targetPosition of targetPositions) {
            for (const approachPosition of this.getAdjacentPositions(targetPosition)) {
                if (!this.isValidPosition(approachPosition, grid)) continue;
                const pathResult = this.movementService.findPaths(
                    grid,
                    { ...sourcePlayer, stats: { ...sourcePlayer.stats, speed } },
                    approachPosition,
                );
                if (pathResult && pathResult.path) {
                    paths.push(pathResult.path);
                }
            }
        }
        return getBestPath(paths, []).path;
    }
    findPathToExactPosition(player: Player, grid: Grid, targetPositions: Position[], isLookingForFlag?: boolean): Path | undefined {
        if (!player.position || targetPositions.length === 0) return undefined;
        const paths: Path[] = [];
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
            if (pathResult && pathResult.path) {
                paths.push(pathResult.path);
            }
        }
        return getBestPath(paths, []).path;
    }
    getPlayerPositions(grid: Grid, excludedPlayers: string[]): Position[] {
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

    getItemPositions(grid: Grid, lookingForOffensiveItems: boolean): Position[] {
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
    async delay(time: number) {
        await this.movementService.delay(time);
    }

    private getPlayerRef(playerId: string, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        return room?.players.find((currentPlayer) => currentPlayer.id === playerId);
    }
    private emitPlayerPosition(roomId: string, player: Player, position: Position) {
        this.gameLogicGateway.server.to(roomId).emit(ActiveGameEvents.PlayerNextPosition, {
            player,
            nextPosition: position,
        });
    }
    private async collectItem(gridInfo: GridInfo, itemPosition: Position, player: Player) {
        if (!player.position) return;

        await this.delay(TAKE_ITEM_DELAY);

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
    private async doorAction(roomId: string, doorPosition: Position) {
        await this.delay(MILLISECOND_MULTIPLIER);
        this.gameLogicGateway.handleDoorToggle({ roomId, position: doorPosition, isOpened: true });
    }
    private canAffordMovement(player: Player, grid: Grid, position: Position): boolean {
        const tile = grid.board[position.x][position.y];
        const tileCost = TILE_COST.get(tile.tile) ?? 0;
        return player.stats.speed >= tileCost;
    }
}
