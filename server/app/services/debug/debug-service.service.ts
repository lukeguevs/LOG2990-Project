import { Injectable } from '@nestjs/common';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { RoomData } from '@common/interfaces';

@Injectable()
export class DebugService {
    constructor(private gameRoomService: GameRoomService) {}

    toggleDebug(roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        room.isDebug = !room.isDebug;
        if (room.isDebug) {
            this.setDebug(room);
        } else {
            this.resetDebug(room);
        }
        return room;
    }

    setDebug(room: RoomData) {
        return room.players;
    }
    resetDebug(room: RoomData) {
        return room.players;
    }

    hostLeft(roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        if (room.isDebug) {
            room.isDebug = false;
            this.setDebug(room);
            return true;
        }
        return false;
    }
}
