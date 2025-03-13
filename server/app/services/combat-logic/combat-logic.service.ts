import { ESCAPE_PERCENTAGE } from '@common/constants';
import { Actions } from '@common/enums';
import { GameState, Player } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable } from '@nestjs/common';
import { GameRoomService } from '../game-room/game-room.service';

@Injectable()
export class CombatService {
    private gameState: GameState = { players: []};
    constructor(private gameRoomService: GameRoomService){}
    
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

    handleStartCombat(playerId: string,roomId: string, targetPosition?: Position ) {
        if (!targetPosition) return { error: 'Target position is required' };
        const room = this.gameRoomService.rooms.get(roomId);
        const enemy = room.players.find((p) => p.position.x === targetPosition.x && p.position.y === targetPosition.y);
        if (enemy && enemy.id !== playerId) {
            const result = this.startCombat(playerId, enemy.id, roomId);
            return { success: 'Combat Started',result};
        } else {
            return { error: 'No adjacent enemy found' };
        }
    }

    startCombat(attackerId: string, defenderId: string, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        if (!room) return { error: 'Room not found' };
    
        const attacker = room.players.find((p) => p.id === attackerId);
        const defender = room.players.find((p) => p.id === defenderId);
    
        if (!attacker || !defender) return { error: 'Combatants not found' };
    
        if (!room.gameState) {
            room.gameState = { players: room.players };
        }
    
        if (!room.gameState.combat) {
            room.gameState.combat = {
                attacker: attackerId,
                defender: defenderId,
                turn: '',
                initialStats: {
                    attacker: { life: attacker.stats.life },
                    defender: { life: defender.stats.life },
                }
            };
        }
    
        const firstTurnPlayer =
            attacker.stats.maxSpeed > defender.stats.maxSpeed
                ? attackerId
                : defender.stats.maxSpeed > attacker.stats.maxSpeed
                ? defenderId
                : Math.random() < 0.5
                ? attackerId
                : defenderId; 
        
        room.gameState.combat.turn = firstTurnPlayer;
    
        return { success: 'Combat started', gameState: room.gameState };
    }
    
    processCombatAction(playerId: string, action: Actions.ATTACK | Actions.ESCAPE) {
        const combat = this.gameState.combat;
        if (!combat || combat.turn !== playerId) return { error: 'Not your turn' };

        const attacker = this.gameState.players.find((p) => p.id === combat.attacker);
        const defender = this.gameState.players.find((p) => p.id === combat.defender);
        if (!attacker || !defender) return { error: 'Combatants not found' };

        if (action === Actions.ATTACK) {
            const attackResult = this.attack(attacker, defender);
            if (attackResult.success) {
                defender.stats.life -= attackResult.damage;
                if (defender.stats.life <= 0) {
                    this.endCombat(attacker.id, defender.id);
                    attacker.victories += 1;
                    return { success: 'Attack succeeded, player defeated', gameState: this.gameState };
                }
            }
        } else if (action === Actions.ESCAPE) {
            const escapeCount = attacker.escapeAttempts[playerId] || 0;
            if (escapeCount >= 2) {
                return { error: 'Escape attempts exceeded, try again next combat' };
            }

            const escapeResult = this.escape();
            if (escapeResult.success) {
                attacker.escapeAttempts[playerId] = escapeCount + 1;

                this.endCombat(null, null);
                return { success: 'Escape succeeded', gameState: this.gameState };
            } else {
                return { error: 'Escape failed' };
            }
        }

        this.gameState.combat.turn = combat.turn === attacker.id ? defender.id : attacker.id;
        return this.gameState;
    }

    attack(attacker: Player, defender: Player) {
        const attackValue = this.rollDice(attacker.stats.attack);
        const defenseValue = this.rollDice(defender.stats.defense);
        const damage = attackValue - defenseValue;

        return damage > 0 ? { success: true, damage } : { success: false, damage };
    }

    rollDice(numDice: number): number {
        return Math.floor(Math.random() * numDice) + 1;
    }

    escape() {
        const escapeChance = Math.random() < ESCAPE_PERCENTAGE;
        return escapeChance ? { success: true } : { success: false };
    }

    endCombat(winnerId: string | null, loserId: string | null) {
        if (this.gameState.combat && winnerId && loserId) {
            const winner = this.gameState.players.find((p) => p.id === winnerId);
            const loser = this.gameState.players.find((p) => p.id === loserId);

            if (winner && loser) {
                const initialAttackerLife = this.gameState.combat.initialStats.attacker.life;
                const initialDefenderLife = this.gameState.combat.initialStats.defender.life;

                winner.stats.life = initialAttackerLife;
                loser.stats.life = initialDefenderLife;
            }
        }
        this.gameState.combat = undefined;
    }
}
