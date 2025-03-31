import { Injectable } from '@nestjs/common';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { Message } from '@common/interfaces';

@Injectable()
export class ChatService {
    constructor(private gameRoomService: GameRoomService) {}

    addMessage(message: Message, roomId: string) {
        this.gameRoomService.rooms.get(roomId).messages.push(message);
    }

    getMessages(roomId: string): Message[] {
        return this.gameRoomService.rooms.get(roomId).messages ?? [];
    }
}
