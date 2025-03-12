import { Injectable } from '@nestjs/common';
import { Player } from '@common/interfaces';
import { Server } from 'socket.io';
import { ActiveGameEvents } from '@common/gateway-events';
import { RANDOMIZER } from '@common/constants';
import { GameRoomService } from '@app/services/game-room/game-room.service';
@Injectable()
export class TurnService {

    private gameStarted: boolean = false;

    constructor(private gameRoomService: GameRoomService) {}
    findRoomFromClient(client: string): string | undefined {
        for (const [roomId, room] of this.gameRoomService.rooms.entries()) {
            const playerIndex = room.players.findIndex((player) => player.id === client);
            if (playerIndex !== -1) {
                return roomId;
            }
        }
        return undefined;
    }

    setFirstTurn(roomId: string, players: Player[]) {
        this.gameStarted = true;
        const room = this.gameRoomService.rooms.get(roomId);
        if (!room) return;

        const sortedPlayers = players.slice().sort((a, b) => {
            if (b.stats?.speed !== a.stats?.speed) {
                return (b.stats?.speed ?? 0) - (a.stats?.speed ?? 0);
            }
            return Math.random() - RANDOMIZER;
        });

        room.currentTurn = sortedPlayers[0];
        room.players = sortedPlayers;

        return room.currentTurn;
    }

    nextTurn(roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);

        if (!room || !room.players.length) return;

        const currentTurn = room.currentTurn;
        const playerOrder = room.players;

        if (!currentTurn) return;

        const currentIndex = playerOrder.findIndex((player) => player.id === currentTurn.id);
        const nextIndex = (currentIndex + 1) % playerOrder.length;
        room.currentTurn = playerOrder[nextIndex];

        return room.currentTurn;
    }

    handlePlayerQuit(roomId: string, quittingPlayerId: string, server: Server): boolean {
        if (!this.gameStarted) return false;
        const room = this.gameRoomService.rooms.get(roomId);
        if (!room) return;

        room.players = room.players.filter((player) => player.id !== quittingPlayerId);
        this.gameRoomService.rooms.set(roomId, room);
        
        if (room.players.length <= 1) {
            server.to(roomId).emit(ActiveGameEvents.NoMorePlayers, {
                player: room.players[0],
            });
            
            this.gameRoomService.rooms.delete(roomId);
            return;
        }
        if (room.currentTurn?.id === quittingPlayerId) {
            this.nextTurn(roomId);
        }
        server.to(roomId).emit(ActiveGameEvents.TurnUpdate, { player: room.currentTurn });
        server.to(roomId).emit(ActiveGameEvents.PlayerDisconnect, { remainingPlayers: room.players });

        return true;
    }
}
