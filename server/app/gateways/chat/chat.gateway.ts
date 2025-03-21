import { ChatEvents } from "@common/gateway-events";
import { Logger } from "@nestjs/common";
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server } from "socket.io";




@WebSocketGateway({cors: true})
export class ChatGateWay{
    @WebSocketServer()
    server: Server;

    constructor(private readonly logger: Logger) {
        
    }


    @SubscribeMessage(ChatEvents.SendMessage)
    sendMessage(@MessageBody data: )

}   