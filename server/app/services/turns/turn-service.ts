import { GameRoomService } from '@app/services/game-room/game-room.service';
import { TimerService } from '@app/services/time/time.service';
import { RANDOMIZER } from '@common/constants';
import { ActiveGameEvents, CTFEvents } from '@common/gateway-events';
import { GameDisconnect, Player, RoomData } from '@common/interfaces';
import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
@Injectable()
export class TurnService {
    private currentTurnIndex: number = 0;
    constructor(
        private gameRoomService: GameRoomService,
        private timeService: TimerService,
    ) {}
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
        const room = this.gameRoomService.rooms.get(roomId);
        if (!room) return;

        const sortedPlayers = players.slice().sort((a, b) => {
            if (b.stats?.maxSpeed !== a.stats?.maxSpeed) {
                return b.stats.maxSpeed - a.stats.maxSpeed;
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
        const nextIndex = (currentIndex === -1 ? this.currentTurnIndex : (currentIndex + 1)) % playerOrder.length;
        room.currentTurn = playerOrder[nextIndex];
        return room.currentTurn;
    }

    handlePlayerQuit(roomId: string, quittingPlayerId: string, server: Server): boolean | Player {
        const room = this.gameRoomService.rooms.get(roomId);
        if (!room || !room.map) return false;
        const currentTurn = room.currentTurn;
        const playerOrder = room.players;
        if (!currentTurn) return;
        this.currentTurnIndex = playerOrder.findIndex((player) => player.id === currentTurn.id);

        const quittingPlayer = room.players.find((player) => player.id === quittingPlayerId);
        room.disconnectedPlayers.push(quittingPlayer);

        room.players = room.players.filter((player) => player.id !== quittingPlayerId);
        this.gameRoomService.rooms.set(roomId, room);

        const noMorePlayers = this.handleNoMorePlayers(room, server, roomId);
        if (noMorePlayers) return noMorePlayers;
        const combatDisconnect = this.handleCombatDisconnect(server, roomId, room, quittingPlayerId, quittingPlayer);
        if (combatDisconnect) return combatDisconnect;
        return this.handleDisconnectEnd(room, server, roomId, quittingPlayerId, quittingPlayer);
    }

    private handleNoMorePlayers(room: RoomData, server: Server, roomId: string) {
        if (room.players.length <= 1 || room.players.filter((player) => !player.type).length === 0) {
            server.to(roomId).emit(ActiveGameEvents.NoMorePlayers, {
                player: room.players[0],
            });
            this.gameRoomService.rooms.delete(roomId);
            this.timeService.stopTimer({ roomId });
            return true;
        }
    }
    private handleCombatDisconnect(server: Server, roomId: string, room: RoomData, quittingPlayerId: string, quittingPlayer: Player) {
        if (room.gameState && room.gameState.combat) {
            const combat = room.gameState.combat;
            const winnerId = combat.attacker === quittingPlayerId ? combat.defender : combat.attacker;
            const winningPlayer = room.players.find((player) => player.id === winnerId);
            if (winningPlayer) {
                winningPlayer.playerStats.nVictories++;
                quittingPlayer.playerStats.nDefeats++;
            }
            if (!(combat.attacker === quittingPlayerId || combat.defender === quittingPlayerId)) {
                server.to(roomId).emit(ActiveGameEvents.PlayerDisconnect, {
                    playerId: quittingPlayerId,
                    remainingPlayers: room.players,
                    itemInformation: { inventory: quittingPlayer.inventory, position: quittingPlayer.position },
                } as GameDisconnect);
                return winningPlayer.id === room.currentTurn?.id ? winningPlayer : true;
            }
        }
    }
    private handleDisconnectEnd(room: RoomData, server: Server, roomId: string, quittingPlayerId: string, quittingPlayer: Player) {
        let nextTurn: Player;
        if (room.currentTurn?.id === quittingPlayerId) {
            nextTurn = this.nextTurn(roomId);
        }
        if (room.flagHolderId === room.currentTurn?.id) {
            room.flagHolderId = undefined;
            server.to(roomId).emit(CTFEvents.FlagDropped);
        }
        server.to(roomId).emit(ActiveGameEvents.TurnUpdate, { player: room.currentTurn });
        server.to(roomId).emit(ActiveGameEvents.PlayerDisconnect, {
            roomId,
            playerId: quittingPlayerId,
            remainingPlayers: room.players,
            itemInformation: { inventory: quittingPlayer.inventory ?? [], position: quittingPlayer.position },
        });

        return nextTurn ? nextTurn : true;
    }
}
