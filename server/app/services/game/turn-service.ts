import { ActiveGameEvents } from '@common/gateway-events';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class TurnService {
    private roomTurns = new Map<string, string>();

    setFirstTurn(roomId: string, firstPlayerId: string) {
        this.roomTurns.set(roomId, firstPlayerId);
    }

    getCurrentTurn(roomId: string): string | null {
        return this.roomTurns.get(roomId) || null;
    }

    nextTurn(roomId: string, playerOrder: string[], server: Server) {
        const currentTurn = this.getCurrentTurn(roomId);
        if (!currentTurn) return;

        const currentIndex = playerOrder.indexOf(currentTurn);
        const nextIndex = (currentIndex + 1) % playerOrder.length;
        const nextPlayer = playerOrder[nextIndex];

        this.roomTurns.set(roomId, nextPlayer);

        server.to(roomId).emit(ActiveGameEvents.TurnUpdate, { currentTurnId: nextPlayer });

        return currentTurn;
    }

    handlePlayerQuit(roomId: string, quittingPlayerId: string, playerOrder: string[], server: Server) {
        if (this.getCurrentTurn(roomId) === quittingPlayerId) {

            this.nextTurn(roomId, playerOrder.filter(p => p !== quittingPlayerId), server);
        }
    }
}
