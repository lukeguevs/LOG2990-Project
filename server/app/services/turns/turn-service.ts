import { Injectable } from '@nestjs/common';
import { Player, RoomData } from '@common/interfaces';
import { Server } from 'socket.io';
import { ActiveGameEvents } from '@common/gateway-events';
import { TimerService } from '@app/services/time/time.service';
import { RANDOMIZER, TURN_DELAY, SNACKBAR_TIME, TURN_DELAY_MILLISECONDS } from '@common/constants';
@Injectable()
export class TurnService {
    rooms: Map<string, RoomData> = new Map();

    constructor(private timerService: TimerService) {}

    findRoomFromClient(client: string): string | null {
        for (const [roomId, room] of this.rooms.entries()) {
            const playerIndex = room.players.findIndex((player) => player.id === client);
            if (playerIndex !== -1) {
                return roomId;
            }
        }
        return null;
    }

    setFirstTurn(roomId: string, players: Player[], server: Server) {
        const room = this.rooms.get(roomId);
        if (!room) return;

        const sortedPlayers = players.slice().sort((a, b) => {
            if (b.stats?.speed !== a.stats?.speed) {
                return (b.stats?.speed ?? 0) - (a.stats?.speed ?? 0);
            }
            return Math.random() - RANDOMIZER;
        });

        room.currentTurn = sortedPlayers[0];
        room.players = sortedPlayers;

        this.timerService.resetTimer(roomId, server, TURN_DELAY);
        setTimeout(() => {
            this.timerService.resetTimer(roomId, server);
        }, TURN_DELAY_MILLISECONDS);

        return room.currentTurn;
    }

    getCurrentTurn(roomId: string): Player | null {
        const room = this.rooms.get(roomId);
        return room ? room.currentTurn : null;
    }

    nextTurn(roomId: string, server: Server) {
        const room = this.rooms.get(roomId);

        if (!room || !room.players.length) return;

        const currentTurn = room.currentTurn;
        const playerOrder = room.players;

        if (!currentTurn) return;

        const currentIndex = playerOrder.findIndex((player) => player.id === currentTurn.id);
        const nextIndex = (currentIndex + 1) % playerOrder.length;
        room.currentTurn = playerOrder[nextIndex];
        this.timerService.resetTimer(roomId, server, TURN_DELAY);
        setTimeout(() => {
            this.timerService.resetTimer(roomId, server);
        }, TURN_DELAY_MILLISECONDS);
        return room.currentTurn;
    }

    handlePlayerQuit(roomId: string, quittingPlayerId: string, server: Server) {
        const room = this.rooms.get(roomId);
        if (!room) return;

        room.players = room.players.filter((player) => player.id !== quittingPlayerId);

        if (room.players.length <= 1) {
            server.to(roomId).emit(ActiveGameEvents.NoMorePlayers, {
                player: room.players[0]
            });

            this.rooms.delete(roomId);
            return;
        }

        if (room.currentTurn?.id === quittingPlayerId) {
            this.nextTurn(roomId, server);
        }

        server.to(roomId).emit(ActiveGameEvents.TurnUpdate, { player: room.currentTurn });
    }
}
