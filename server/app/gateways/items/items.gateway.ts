import { GameRoomService } from '@app/services/game-room/game-room.service';
import { ITEM_DROP_DELAY } from '@common/constants';
import { ActiveGameEvents } from '@common/gateway-events';
import { ItemsDropped, ItemUpdate } from '@common/interfaces';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
@Injectable()
export class ItemGateway {
    @WebSocketServer()
    server: Server;
    private processedDisconnections = new Map<string, ItemsDropped>();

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
        this.server.to(data.roomId).emit(ActiveGameEvents.ItemUpdate, { item: data.item, itemPosition: data.itemPosition, playerId: data.playerId });
    }

    @SubscribeMessage(ActiveGameEvents.ItemsDropped)
    handleDroppedItems(@MessageBody() data: ItemUpdate) {
        const room = this.gameRoomService.rooms.get(data.roomId);
        const player = room.players.find((p) => p.id === data.playerId);
        player.inventory = [];
    }

    @SubscribeMessage(ActiveGameEvents.ItemDroppedPlayerDisconnected)
    handlePlayerDisconnected(@MessageBody() data: ItemsDropped) {
        const roomId = data.roomId;
        if (this.processedDisconnections.has(roomId)) {
            this.logger.log(`Reusing stored item drop data for room ${roomId}`);
            const storedData = this.processedDisconnections.get(roomId);
            this.server.to(roomId).emit(ActiveGameEvents.ItemDroppedPlayerDisconnected, storedData);
            return;
        }

        this.logger.log(`Processing first item drop event for room ${roomId}`);
        this.processedDisconnections.set(roomId, data);
        this.server.to(roomId).emit(ActiveGameEvents.ItemDroppedPlayerDisconnected, data);

        setTimeout(() => {
            this.processedDisconnections.delete(roomId);
            this.logger.log(`Cleared stored disconnection data for room ${roomId}`);
        }, ITEM_DROP_DELAY);
    }
}
