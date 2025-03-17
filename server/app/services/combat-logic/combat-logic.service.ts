import { GameRoomService } from '@app/services/game-room/game-room.service';
import { ESCAPE_PERCENTAGE, WINNING_CONDITION } from '@common/constants';
import { Actions, TileTypes } from '@common/enums';
import { Player } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class CombatService {
    constructor(
        private gameRoomService: GameRoomService,
        private logger: Logger,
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
        const attacker = room.players.find((p) => p.id === attackerId);
        const defender = room.players.find((p) => p.id === defenderId);

        if (!attacker || !defender) return { error: 'Combatants not found' };

        if (!room.gameState) {
            room.gameState = { players: [attacker, defender] };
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
                attacker: firstTurnPlayer === attackerId ? { ...attacker.stats } : { ...defender.stats },
                defender: secondTurnPlayer === attackerId ? { ...attacker.stats } : { ...defender.stats },
            },
        };
        this.isIce(attacker.id, roomId);
        this.isIce(defender.id, roomId);

        return { success: 'Combat started', gameState: room.gameState };
    }

    processCombatAction(action: Actions.ATTACK | Actions.ESCAPE, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        const combat = room.gameState.combat;

        const attacker = room.players.find((p) => p.id === combat.attacker);
        const defender = room.players.find((p) => p.id === combat.defender);

        if (action === Actions.ATTACK) {
            const attackResult = this.attack(attacker, defender, roomId);
            this.logger.log(attackResult);
            if (attackResult.defenderLife) {
                defender.stats.life = attackResult.defenderLife;
                combat.attacker = defender.id;
                combat.defender = attacker.id;
                [combat.initialStats.attacker, combat.initialStats.defender] = 
                [combat.initialStats.defender, combat.initialStats.attacker];            
                combat.turn = defender.id;
                return { success: 'Attack not defeated', gameState: room.gameState, damage: attackResult.damage };
            }else{
                this.endCombat(roomId, attacker.id, defender.id);
                attacker.victories += 1;
                attacker.escapeAttempts = 0;
                defender.escapeAttempts = 0;
                return { success: 'Attack defeated', gameState: room.gameState };
            }
        } else if (action === Actions.ESCAPE) {
            const escapeCount = attacker.escapeAttempts || 0;
            if (escapeCount >= 2) {
                return { error: 'Escape attempts exceeded, try again next combat' };
            }

            const escapeResult = this.escape();
            attacker.escapeAttempts = escapeCount + 1;
            if (escapeResult.success) {
                attacker.escapeAttempts = 0;
                defender.escapeAttempts = 0;
                this.endCombat(roomId, null, null);
                return { success: 'Escape succeeded', gameState: room.gameState };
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

    attack(attacker: Player, defender: Player, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        const initialAttack = room.gameState.combat.initialStats.attacker.attack;
        const initialDefense = room.gameState.combat.initialStats.defender.defense;
        const attackValue = this.rollDice(initialAttack);
        const defenseValue = this.rollDice(initialDefense);
        const damage = attackValue + attacker.stats.attack;
        const defenderLife = Math.max(0, defenseValue + defender.stats.defense - damage);
        return { damage, defenderLife };
    }

    isIce(playerId: string, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        const player = room.players.find((p) => p.id === playerId);
    
        if (!player || player.isIceApplied) return; 
    
        const board = room.map.board;
        for (const row of board) {
            for (const cell of row) {
                if (cell.tile === TileTypes.ICE && cell.player?.id === playerId) {
                    player.stats.attack -= 2;
                    player.stats.defense -= 2;
                    player.isIceApplied = true;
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

    endCombat(roomId: string, winnerId: string | null, loserId: string | null) {
        const room = this.gameRoomService.rooms.get(roomId);
        const combat = room.gameState.combat;
        const winner = room.players.find((p) => p.id === winnerId);
        const loser = room.players.find((p) => p.id === loserId);
        room.players.forEach((player) => {
            if(player.isIceApplied){
                player.stats.attack +=2;
                player.stats.defense +=2;
            }
            player.isIceApplied = false; 
        
        });
    
        if (combat && winnerId && loserId) {
            const winner = room.players.find((p) => p.id === winnerId);
            const loser = room.players.find((p) => p.id === loserId);
            if (winner.victories >= WINNING_CONDITION) {
                room.gameState.combat.finished = true;
            }
            if (winner && loser) {
                const initialAttackerStats = combat.initialStats.attacker;
                const initialDefenderStats = combat.initialStats.defender;

                winner.stats = initialAttackerStats;
                loser.stats = initialDefenderStats;
                room.gameState.players = [winner, loser];
            }
        }
        room.gameState.combat = undefined;
    }
}
