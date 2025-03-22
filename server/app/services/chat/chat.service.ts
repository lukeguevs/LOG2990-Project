import { Message } from "@common/interfaces";
import { Injectable } from "@nestjs/common";
import { GameRoomService } from "../game-room/game-room.service";

@Injectable()
export class ChatService {

    constructor(private gameRoomService: GameRoomService) {}
    
    addMessage(message: Message, roomId: string) {
        this.gameRoomService.rooms.get(roomId).messages.push(message);
    }

    getMessages(roomId): Message[] {
        return this.gameRoomService.rooms.get(roomId).messages;
    }
}