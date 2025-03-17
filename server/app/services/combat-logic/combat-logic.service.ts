import { GameRoomService } from '@app/services/game-room/game-room.service';
import { BASE_STAT, ESCAPE_PERCENTAGE, WINNING_CONDITION } from '@common/constants';
import { Actions, CombatResults, TileTypes } from '@common/enums';
import { Player } from '@common/interfaces';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class CombatService {
    constructor(
        private gameRoomService: GameRoomService,
        private logger: Logger,
    ) {}

    handleStartCombat(playerId: string, roomId: string, target?: Player) {
        const room = this.gameRoomService.rooms.get(roomId);
        if (target && target.id !== playerId) {
            const result = this.startCombat(playerId, target.id, roomId);
            return { message: CombatResults.COMBAT_STARTED, result };
        } else {
            return { message: 'No target found' };
        }
    }

    startCombat(attackerId: string, defenderId: string, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        const attacker = room.players.find((p) => p.id === attackerId);
        const defender = room.players.find((p) => p.id === defenderId);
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

        return { message: CombatResults.COMBAT_STARTED, gameState: room.gameState };
    }

    processCombatAction(action: Actions.ATTACK | Actions.ESCAPE, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        const combat = room.gameState.combat;

        const attacker = room.players.find((p) => p.id === combat.attacker);
        const defender = room.players.find((p) => p.id === combat.defender);

        if (action === Actions.ATTACK) {
            const attackResult = this.attack(defender, roomId);
            this.logger.log(attackResult);
            if (attackResult.defenderLife) {
                defender.stats.life = attackResult.defenderLife;
                combat.attacker = defender.id;
                combat.defender = attacker.id;
                [combat.initialStats.attacker, combat.initialStats.defender] = 
                [combat.initialStats.defender, combat.initialStats.attacker];            
                combat.turn = defender.id;
                return { message: CombatResults.ATTACK_NOT_DEFEATED, gameState: room.gameState, damage: attackResult.damage };
            }else{
                this.endCombat(roomId, attacker.id, defender.id);
                attacker.victories += 1;
                attacker.escapeAttempts = 0;
                defender.escapeAttempts = 0;
                return { message: CombatResults.ATTACK_DEFEATED, gameState: room.gameState };
            }
        } else if (action === Actions.ESCAPE) {
            const escapeCount = attacker.escapeAttempts || 0;
            if (escapeCount >= 2) {
                return { message: CombatResults.NO_MORE_ESCAPES };
            }

            const escapeResult = this.escape();
            attacker.escapeAttempts = escapeCount + 1;
            if (escapeResult.success) {
                attacker.escapeAttempts = 0;
                defender.escapeAttempts = 0;
                this.endCombat(roomId, null, null);
                return { message: CombatResults.ESCAPE_SUCCEEDED, gameState: room.gameState };
            } else {
                combat.attacker = defender.id;
                combat.defender = attacker.id;
                combat.turn = defender.id;
                return { message: CombatResults.ESCAPE_FAILED, gameState: room.gameState };
            }
        }

        room.gameState.combat.turn = combat.turn === attacker.id ? defender.id : attacker.id;
        return room.gameState;
    }

    attack(defender: Player, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        const initialAttack = room.gameState.combat.initialStats.attacker.attack;
        const initialDefense = room.gameState.combat.initialStats.defender.defense;
        const initialDefenderLife =  defender.stats.life;
        const attackValue = this.rollDice(initialAttack);
        const defenseValue = this.rollDice(initialDefense);
        const damage = attackValue + BASE_STAT;
        const defenderLife = Math.max(0, defenseValue + BASE_STAT + initialDefenderLife  - damage);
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
