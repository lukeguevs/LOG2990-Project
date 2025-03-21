import { Injectable } from "@nestjs/common";
import { GameRoomService } from "../game-room/game-room.service";
import { Message } from "@common/interfaces";

@Injectable()
export class ChatService {

    constructor(private gameRoomService: GameRoomService) {}
    
    addMessage(message: Message, roomId: string) {
        if (!this.gameRoomService.rooms.get(roomId).messages)
            this.gameRoomService.rooms.get(roomId).messages = [];
        this.gameRoomService.rooms.get(roomId).messages.push(message);
    }

    getMessages(roomId): Message[] {
        return this.gameRoomService.rooms.get(roomId).messages;
    }
}