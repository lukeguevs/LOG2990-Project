import { GameRoomService } from '@app/services/game-room/game-room.service';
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

    constructor(
        private readonly logger: Logger,
        private gameRoomService: GameRoomService
    ) {}

    @SubscribeMessage(ActiveGameEvents.ItemSwapped)
    handleItemSwap(@MessageBody() data: ItemUpdate) {
        this.logger.log(`Inventory ${data.inventory}`);
        const room = this.gameRoomService.rooms.get(data.roomId);
        const player = room.players.find((p)=>p.id === data.playerId);
        player.inventory = data.inventory;
        this.server
            .to(data.roomId)
            .emit(ActiveGameEvents.ItemUpdate, { item: data.item, itemPosition: data.itemPosition, playerId: data.playerId });
    }

    @SubscribeMessage(ActiveGameEvents.ItemsDropped)
    handleDroppedItems(@MessageBody() data:ItemUpdate){
        const room = this.gameRoomService.rooms.get(data.roomId);
        const player = room.players.find((p) => p.id === data.playerId);
        player.inventory = [];
    }

    @SubscribeMessage(ActiveGameEvents.ItemDroppedPlayerDisconnected)
    handlePlayerDisconnected(@MessageBody() data:ItemsDropped){
        this.logger.log(`Item dropped`);
        this.server.to(data.roomId).emit(ActiveGameEvents.ItemDroppedPlayerDisconnected,{ positions:data.positions, inventory: data.inventory });
    }
}
