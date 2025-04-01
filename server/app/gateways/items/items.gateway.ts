import { GameRoomService } from '@app/services/game-room/game-room.service';
import { ITEM_DROP_DELAY } from '@common/constants';
import { ActiveGameEvents } from '@common/gateway-events';
import { BoardCell, Item, ItemsDropped, ItemUpdate } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
@Injectable()
export class ItemGateway {
    @WebSocketServer()
    server: Server;
    private processedConnections = new Map<string, ItemsDropped>();

    constructor(
        private readonly logger: Logger,
        private gameRoomService: GameRoomService,
    ) {}

    @SubscribeMessage(ActiveGameEvents.ItemSwapped)
    handleItemSwap(@MessageBody() data: ItemUpdate) {
        this.logger.log(`Inventory ${data.inventory}`);
        const room = this.gameRoomService.rooms.get(data.roomId);
        const player = room.players.find((playerToFind) => playerToFind.id === data.playerId);
        player.inventory = data.inventory;
        // room.map.board[data.itemPosition.x][data.itemPosition.y].item.name = data.item.id;
        // room.map.board[data.itemPosition.x][data.itemPosition.y].item.description = data.item.tooltip;
        this.server.to(data.roomId).emit(ActiveGameEvents.ItemUpdate, { item: data.item, itemPosition: data.itemPosition, playerId: data.playerId });
    }

    @SubscribeMessage(ActiveGameEvents.ResetInventory)
    handleDroppedItems(@MessageBody() data: ItemUpdate) {
        const room = this.gameRoomService.rooms.get(data.roomId);
        const player = room.players.find((p) => p.id === data.playerId);
        player.inventory = [];
    }

    @SubscribeMessage(ActiveGameEvents.ItemsDropped)
    handlePlayerDisconnected(@MessageBody() data: ItemsDropped) {
        const roomId = data.roomId;
        if (this.processedConnections.has(roomId)) {
            this.logger.log(`Reusing stored item drop data for room ${roomId}`);
            const storedData = this.processedConnections.get(roomId);
            this.server.to(roomId).emit(ActiveGameEvents.ItemsDropped, storedData);
            return;
        }

        this.logger.log(`Processing first item drop event for room ${roomId}`);
        this.processedConnections.set(roomId, data);
        this.server.to(roomId).emit(ActiveGameEvents.ItemsDropped, data);
        const room = this.gameRoomService.rooms.get(roomId);
        const board = room.map.board;
        const inventory = data.inventory as Item[];
        this.updateMapForItems(board, inventory, data.positions);
        setTimeout(() => {
            this.processedConnections.delete(roomId);
            this.logger.log(`Cleared stored disconnection data for room ${roomId}`);
        }, ITEM_DROP_DELAY);
    }

    updateMapForItems(board: BoardCell[][], inventory: Item[], positions: Position[]) {
        const maxItemsToDrop = Math.min(positions.length, inventory.length ?? 0, 2);
        for (let x = 0; x < maxItemsToDrop; x++) {
            const position = positions[x];
            if (position && board[position.x] && board[position.x][position.y]) {
                board[position.x][position.y].item = {
                    name: inventory[x].id,
                    description: inventory[x].tooltip,
                };
            }
        }
    }
}
