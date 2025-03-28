import { ActiveGameEvents } from '@common/gateway-events';
import { ItemUpdate } from '@common/interfaces';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true })
@Injectable()
export class ItemGateway {
    @WebSocketServer()
    server: Server;

    constructor(private readonly logger: Logger) {}

    @SubscribeMessage(ActiveGameEvents.ItemSwapped)
    handleItemSwap(@MessageBody() data: ItemUpdate) {
        this.logger.log(`Item ${data.itemId} picked up by ${data.playerId} in room ${data.roomId}`);
        this.server
            .to(data.roomId)
            .emit(ActiveGameEvents.ItemUpdate, { itemId: data.itemId, itemPosition: data.itemPosition, playerId: data.playerId });
    }
}
