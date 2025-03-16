import { GameRoomService } from '@app/services/game-room/game-room.service';
import { ESCAPE_PERCENTAGE } from '@common/constants';
import { Actions, TileTypes } from '@common/enums';
import { Player } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class CombatService {
    constructor(private gameRoomService: GameRoomService,
        private logger:Logger
    ) {}

    // handleOpenDoor(targetPosition?: Position) {
    //     if (!targetPosition) return { error: 'Target position is required' };

    //     const door = this.gameState.doors.find((d) => d.position.x === targetPosition.x && d.position.y === targetPosition.y);
    //     if (door && door.state === DoorState.CLOSED) {
    //         door.state = DoorState.OPEN;
    //         return { success: 'Door opened', gameState: this.gameState };
    //     } else {
    //         return { error: 'No door at this position or already open' };
    //     }
    // }

    // handleCloseDoor(targetPosition?: Position) {
    //     if (!targetPosition) return { error: 'Target position is required' };

    //     const door = this.gameState.doors.find((d) => d.position.x === targetPosition.x && d.position.y === targetPosition.y);
    //     if (door && door.state === DoorState.OPEN) {
    //         const playersAtDoor = this.gameState.players.filter((p) => p.position.x === targetPosition.x && p.position.y === targetPosition.y);
    //         if (playersAtDoor.length === 0) {
    //             door.state = DoorState.CLOSED;
    //             return { success: 'Door closed', gameState: this.gameState };
    //         } else {
    //             return { error: 'Cannot close door, players are on this tile' };
    //         }
    //     } else {
    //         return { error: 'No open door at this position' };
    //     }
    // }

    handleStartCombat(playerId: string, roomId: string, targetPosition?: Position) {
        if (!targetPosition) return { error: 'Target position is required' };
        const room = this.gameRoomService.rooms.get(roomId);
        const enemy = room.players.find((p) => p.position.x === targetPosition.x && p.position.y === targetPosition.y);
        if (enemy && enemy.id !== playerId) {
            const result = this.startCombat(playerId, enemy.id, roomId);
            return { success: 'Combat Started', result };
        } else {
            return { error: 'No adjacent enemy found' };
        }
    }

    startCombat(attackerId: string, defenderId: string, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        if (!room) return { error: 'Room not found' };
        this.isIce(attackerId,roomId);
        this.isIce(defenderId,roomId);
        const attacker = room.players.find((p) => p.id === attackerId);
        this.logger.log(attacker.stats.attack);
        const defender = room.players.find((p) => p.id === defenderId);

        if (!attacker || !defender) return { error: 'Combatants not found' };

        if (!room.gameState) {
            room.gameState = { players: [attacker,defender] };
        }

        const firstTurnPlayer =
        attacker.stats.maxSpeed > defender.stats.maxSpeed
        ? attackerId
        : defender.stats.maxSpeed > attacker.stats.maxSpeed
        ? defenderId
        : attackerId; 

        const secondTurnPlayer = firstTurnPlayer === attackerId ? defenderId : attackerId; 

        room.gameState.combat = {
            attacker: firstTurnPlayer, 
            defender: secondTurnPlayer,
            turn: firstTurnPlayer,
            initialStats: {
                attacker: { life: firstTurnPlayer === attackerId ? attacker.stats.life : defender.stats.life },
                defender: { life: secondTurnPlayer === attackerId ? attacker.stats.life : defender.stats.life },
            },
            
        };

        return { success: 'Combat started', gameState: room.gameState };
    }

    processCombatAction( action: Actions.ATTACK | Actions.ESCAPE, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        const combat = room.gameState.combat;

        const attacker = room.players.find((p) => p.id === combat.attacker);
        const defender = room.players.find((p) => p.id === combat.defender);
        
        if (action === Actions.ATTACK) {
            const attackResult = this.attack(attacker, defender);
            if (attackResult.success === false) {
                defender.stats.life -= attackResult.damage;
                combat.attacker = defender.id;
                combat.defender = attacker.id;
                combat.turn = defender.id;
                return { success: 'Attack succeeded, player not defeated', gameState: room.gameState, damage: attackResult.damage }; 
            }
            if (defender.stats.life <= 0) {
                this.endCombat(roomId,attacker.id, defender.id);
                attacker.victories += 1;
                return { success: 'Attack succeeded, player defeated', gameState: room.gameState };
            }
        } else if (action === Actions.ESCAPE) {
            const escapeCount = attacker.escapeAttempts || 0;
            if (escapeCount >= 2) {
                return { error: 'Escape attempts exceeded, try again next combat' };
            }

            const escapeResult = this.escape();
            if (escapeResult.success) {
                attacker.escapeAttempts = escapeCount + 1;

                this.endCombat(roomId,null, null);
                return { success: 'Escape succeeded, no winner', gameState: room.gameState };
            } else {
                combat.attacker = defender.id;
                combat.defender = attacker.id;
                combat.turn = defender.id;
                return { error: 'Escape failed', gameState: room.gameState };
            }
        }

        room.gameState.combat.turn = combat.turn === attacker.id ? defender.id : attacker.id;
        return room.gameState;
    }

    attack(attacker: Player, defender: Player) {
        const attackValue = this.rollDice(attacker.stats.attack);
        const defenseValue = this.rollDice(defender.stats.defense);
        const damage = attackValue - defenseValue;

        return damage > 0 ? { success: true, damage } : { success: false, damage };
    }

    isIce(playerId: string, roomId:string){
        const room = this.gameRoomService.rooms.get(roomId);
        const board = room.map.board;
        for (let rowIndex = 0; rowIndex < board.length; rowIndex++) {
            for (let colIndex = 0; colIndex < board[rowIndex].length; colIndex++) {
                const cell = board[rowIndex][colIndex];
                if(cell.tile === TileTypes.ICE && cell.player?.id === playerId){
                    const player = room.players.find((p) => p.id === playerId);
                    player.stats.attack-=2;
                    player.stats.defense-=2;
                }
            }
        }
    }

    rollDice(numDice: number): number {
        return Math.floor(Math.random() * numDice) + 1;
    }

    escape() {
        const escapeChance = Math.random() < ESCAPE_PERCENTAGE;
        return escapeChance ? { success: true } : { success: false };
    }

    endCombat(roomId:string,winnerId: string | null, loserId: string | null) {
        const room = this.gameRoomService.rooms.get(roomId);
        const combat = room.gameState.combat;
        if (combat && winnerId && loserId) {
            const winner = room.players.find((p) => p.id === winnerId);
            const loser = room.players.find((p) => p.id === loserId);
            if(winner.victories >= 3){
                room.gameState.combat.finished = true;
            }
            if (winner && loser) {
                const initialAttackerLife = combat.initialStats.attacker.life;
                const initialDefenderLife = combat.initialStats.defender.life;

                winner.stats.life = initialAttackerLife;
                loser.stats.life = initialDefenderLife;
                room.gameState.players = [winner,loser]
            }
        }
        room.gameState.combat = undefined;
    }
}
