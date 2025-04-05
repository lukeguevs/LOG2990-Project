import { Injectable, OnModuleInit } from '@nestjs/common';
import { createItem, findAvailableTerrainForItem } from '@common/shared-utils';
import { BoardCell, CombatAction, MovePlayer, Player, RoomData } from '@common/interfaces';
import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { ModuleRef } from '@nestjs/core';
import { ItemGateway } from '@app/gateways/items/items.gateway';
import { Directions, ItemId, ItemTypes } from '@common/enums';
import { ActiveGameEvents, CTFEvents } from '@common/gateway-events';
import { MOVEMENT_DELAY } from '@common/constants';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { VirtualPlayerService } from '@app/services/virtual-player/virtual-player-service/virtual-player.service';
import { Position } from '@common/types';
import { AttackResult } from '@app/interfaces/game-logic-interfaces';

@Injectable()
export class GameLogicService implements OnModuleInit {
    private itemGateway: ItemGateway;
    private gameLogicGateway: GameLogicGateway;
    constructor(
        private combatService: CombatService,
        private moduleRef: ModuleRef,
        private gameModeService: GameModeService,
        private movementService: MovementService,
        private virtualPlayerService: VirtualPlayerService,
    ) {}
    onModuleInit() {
        this.itemGateway = this.moduleRef.get(ItemGateway);
        this.gameLogicGateway = this.moduleRef.get(GameLogicGateway);
    }

    setNextPosition(player: Player, data: CombatAction, room: RoomData) {
        const nextPosition =
            player.position === player.startingPoint
                ? player.startingPoint
                : this.combatService.findNextPlayerPosition(player.startingPoint, data.roomId);
        if (player.type) {
            const availablePositions = findAvailableTerrainForItem(player.position, room.map.board);
            this.itemGateway.handlePlayerDisconnected({
                roomId: data.roomId,
                inventory: player.inventory,
                positions: availablePositions,
            });
        }
        return nextPosition;
    }
    async handleCombat(player: Player, data: CombatAction, nextPosition: Position, room: RoomData, result: AttackResult) {
        if (player.type) {
            for (const item of player.inventory) {
                if (item.id.includes(ItemTypes.FLAG)) {
                    this.gameModeService.flagDropped(data.roomId);
                    this.gameLogicGateway.server.to(data.roomId).emit(CTFEvents.FlagDropped);
                }
            }
        }
        const playerIndex = room.players.findIndex((playerToFind) => playerToFind.id === player.id);
        if (playerIndex !== -1) {
            room.players[playerIndex].position = nextPosition;
            room.players[playerIndex].inventory = [];
        }
        if (room.currentTurn && room.currentTurn.type) {
            await this.movementService.delay(MOVEMENT_DELAY);
            this.gameLogicGateway.server.to(data.roomId).emit(ActiveGameEvents.MapRequest);
            if (result.gameState.players[0].type && room.currentTurn.id === result.gameState.players[0].id) {
                const virtualPlayerIndex = room.players.findIndex((playerToFind) => playerToFind.id === result.gameState.players[0].id);
                this.virtualPlayerService.afterCombatTurn(room.players[virtualPlayerIndex], data.roomId);
            } else {
                this.gameLogicGateway.handleEndTurn({ roomId: data.roomId });
            }
        }
    }
    turnAction(roomId: string, currentPlayer: Player) {
        this.virtualPlayerService.turnAction(roomId, currentPlayer);
    }
    async moveAction(room: RoomData, movingPlayer: Player, data: MovePlayer, index: number, playerInRoom: Player, nextPosition: Position) {
        const tile = data.grid.board[nextPosition.x][nextPosition.y];
        const prevPosition = index > 0 ? data.path.positions[index - 1] : movingPlayer.position;
        movingPlayer.position = prevPosition;

        if (nextPosition.x > prevPosition.x) movingPlayer.lastDirection = Directions.RIGHT;
        else if (nextPosition.x < prevPosition.x) movingPlayer.lastDirection = Directions.LEFT;

        await this.movementService.delay(MOVEMENT_DELAY);

        this.moveLogic(room, playerInRoom, data, movingPlayer, nextPosition);

        if (tile.item.name && !tile.item.name.includes(ItemTypes.STARTING_POINT)) {
            if (this.handleItemPickup(tile, playerInRoom, movingPlayer, data.roomId)) {
                return true;
            }
        }
        return this.checkWinningTeam(data.roomId, movingPlayer);
    }

    private checkWinningTeam(roomId: string, player: Player) {
        const winningTeam = this.gameModeService.checkFlagCaptured(roomId, player);
        if (winningTeam) {
            this.gameLogicGateway.server.to(roomId).emit(CTFEvents.FlagCaptured, { winningTeam });
            return true;
        }
    }
    private handleItemPickup(tile: BoardCell, playerInRoom: Player, movingPlayer: Player, roomId: string) {
        const item = createItem(tile.item.name as ItemId, tile.item.description);
        if (!playerInRoom.inventory) {
            playerInRoom.inventory = [];
        }
        playerInRoom.inventory.push(item);
        this.gameLogicGateway.server.to(roomId).emit(ActiveGameEvents.ItemPickedUp, {
            item,
            itemPosition: movingPlayer.position,
            playerId: movingPlayer.id,
        });
        this.gameLogicGateway.server.to(roomId).emit(ActiveGameEvents.PlayerNextPosition, {
            player: movingPlayer,
            nextPosition: movingPlayer.position,
        });
        playerInRoom.playerStats.nItemsCollected++;
        return true;
    }
    private moveLogic(room: RoomData, playerInRoom: Player, data: MovePlayer, movingPlayer: Player, nextPosition: Position) {
        if (!room || !playerInRoom) {
            this.gameLogicGateway.server.to(data.roomId).emit(ActiveGameEvents.PlayerDisconnect, { playerId: movingPlayer.id });
            return true;
        }

        this.gameLogicGateway.server.to(data.roomId).emit(ActiveGameEvents.PlayerNextPosition, {
            player: movingPlayer,
            nextPosition,
        });

        this.gameModeService.setTilesVisited(room, playerInRoom, nextPosition);

        movingPlayer.position = nextPosition;

        if (!data.isRightClick) {
            this.movementService.decreaseSpeed(movingPlayer, data.grid, nextPosition);
        }
    }
}
