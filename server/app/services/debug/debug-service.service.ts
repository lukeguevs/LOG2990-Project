import { Injectable } from '@nestjs/common';
import { GameRoomService } from '@app/services/game-room/game-room.service';

@Injectable()
export class DebugService {
    constructor(private gameRoomService: GameRoomService) {}

    toggleDebug(roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        room.isDebug = !room.isDebug;
        return room;
    }

    hostLeft(roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        if (room && room.isDebug) {
            room.isDebug = false;
            return true;
        }
        return false;
    }
}
