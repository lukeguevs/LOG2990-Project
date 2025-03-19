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

    hasHostLeft(roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        if (room) {
            const isHostStillThere = room.players.find((player) => player.isHost) !== undefined;
            if (!isHostStillThere && room.isDebug) {
                room.isDebug = !room.isDebug;
                return !isHostStillThere;
            }
            return isHostStillThere;
        }
        return false;
    }
}
