import { Injectable } from '@nestjs/common';
import { Player, RoomData } from '@common/interfaces';
import { Server } from 'socket.io';
import { ActiveGameEvents } from '@common/gateway-events';
import { TimerService } from '../time/time.service';

@Injectable()
export class TurnService {

    rooms: Map<string, RoomData> = new Map();

    constructor() {}
    

    setFirstTurn(roomId: string, firstPlayer: Player) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.currentTurn = firstPlayer;
        }
    }

    getCurrentTurn(roomId: string): Player | null {
        const room = this.rooms.get(roomId);
        return room ? room.currentTurn : null; 
    }

    nextTurn(roomId: string) {
        const room = this.rooms.get(roomId);

        if (!room || !room.players.length) return;

        const currentTurn = room.currentTurn;
        const playerOrder = room.players;

        if (!currentTurn) return;

        const currentIndex = playerOrder.findIndex((player) => player.id === currentTurn.id);
        const nextIndex = (currentIndex + 1) % playerOrder.length; 
        room.currentTurn = playerOrder[nextIndex];

        return room.currentTurn;
    }


    handlePlayerQuit(roomId: string, quittingPlayerId: string, server: Server) {
        const room = this.rooms.get(roomId);
        if (room) {
            if (room.currentTurn.id === quittingPlayerId) {
                this.nextTurn(roomId);
            }
            server.to(roomId).emit(ActiveGameEvents.TurnUpdate, { player: room.currentTurn });  
        }
    }

}
