import { Injectable } from '@nestjs/common';
import { Player } from '@common/interfaces';
import { Server } from 'socket.io';
import { GameRoomService } from '../game-room/game-room.service';
import { ActiveGameEvents } from '@common/gateway-events';

@Injectable()
export class TurnService {
    constructor(private gameRoomService: GameRoomService) {}

    setFirstTurn(roomId: string, firstPlayer: Player) {
        const room = this.gameRoomService.rooms.get(roomId);
        if (room) {
            room.currentTurn = firstPlayer;
        }
    }

    getCurrentTurn(roomId: string): Player | null {
        const room = this.gameRoomService.rooms.get(roomId);
        return room ? room.currentTurn : null;
    }

    nextTurn(roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        console.log(room);
        if (!room || !room.players.length) return;

        const currentTurn = room.currentTurn;
        const playerOrder = this.gameRoomService.getPlayers(roomId);

        if (!currentTurn) return;

        const currentIndex = playerOrder.findIndex((player) => player.id === currentTurn.id);
        const nextIndex = (currentIndex + 1) % playerOrder.length; 
        const nextPlayer = playerOrder[nextIndex];


        room.currentTurn = nextPlayer;

        return nextPlayer;
    }

    
    handlePlayerQuit(roomId: string, quittingPlayerId: string, server: Server) {
        const room = this.gameRoomService.rooms.get(roomId);
        if (room) {
            if (room.currentTurn.id === quittingPlayerId) {
                this.nextTurn(roomId);
            }

            const currentPlayer = room.currentTurn;
            server.to(roomId).emit(ActiveGameEvents.TurnUpdate, { player: currentPlayer });
        }
    }
}
