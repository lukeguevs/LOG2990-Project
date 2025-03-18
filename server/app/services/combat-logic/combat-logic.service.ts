import { GameRoomService } from '@app/services/game-room/game-room.service';
import { BASE_STAT, ESCAPE_PERCENTAGE, MAX_STAT, WINNING_CONDITION } from '@common/constants';
import { Actions, CombatResults, TileTypes } from '@common/enums';
import { Player } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class CombatService {
    constructor(
        private gameRoomService: GameRoomService,
        private logger: Logger,
    ) {}

    handleStartCombat(playerId: string, roomId: string, target?: Player) {
        if (target && target.id !== playerId) {
            const result = this.startCombat(playerId, target.id, roomId);
            return result;
        } else {
            return { message: 'No target found' };
        }
    }

    private startCombat(attackerId: string, defenderId: string, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        const attacker = room.players.find((p) => p.id === attackerId);
        const defender = room.players.find((p) => p.id === defenderId);
        room.gameState = { players: [attacker, defender] };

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

    findNextPlayerPosition(playerId: string, newStartingPosition: Position, roomId: string): Position | null {
        if (!newStartingPosition) return null;
        const players = this.gameRoomService.getPlayers(roomId);
    
        const isPlayerAtnewStartingPosition = players.some(
            (p) => p.position?.x === newStartingPosition.x && p.position?.y === newStartingPosition.y && p.id === playerId
        );
    
        if (!players.some(
            (p) => p.position?.x === newStartingPosition.x && p.position?.y === newStartingPosition.y
        ) || isPlayerAtnewStartingPosition) {
            return newStartingPosition;
        }
    
        const directions = [
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 },
        ];
    
        for (let direction of directions) {
            let newX = newStartingPosition.x + direction.x;
            let newY = newStartingPosition.y + direction.y;
    
            if (this.isValidPosition(newX, newY, roomId)) {
                const isOccupied = players.some((p) => p.position?.x === newX && p.position?.y === newY);
    
                if (!isOccupied) {
                    return { x: newX, y: newY };
                }
            }
        }
        return newStartingPosition;
    }

    private isValidPosition(x: number, y: number, roomId: string): boolean {
        const gridSize = this.gameRoomService.rooms.get(roomId).map.gridSize
        return x >= 0 && x < gridSize && y >= 0 && y < gridSize;
    }

    processCombatAction(action: Actions.ATTACK | Actions.ESCAPE, roomId: string) {
        const room = this.gameRoomService.rooms.get(roomId);
        const combat = room.gameState.combat;
        if(!combat){return;}

        const attacker = room.players.find((p) => p.id === combat.attacker);
        const defender = room.players.find((p) => p.id === combat.defender);

        if (action === Actions.ATTACK) {
            const attackResult = this.attack(attacker, defender, roomId);
            this.logger.log(attackResult);
            if (attackResult.attackResult > 0) {
                defender.stats.life =
                    attackResult.attackResult > room.gameState.combat.initialStats.defender.life
                        ? room.gameState.combat.initialStats.defender.life
                        : attackResult.attackResult;

                combat.attacker = defender.id;
                combat.defender = attacker.id;
                [combat.initialStats.attacker, combat.initialStats.defender] = [combat.initialStats.defender, combat.initialStats.attacker];
                combat.turn = defender.id;
                return {
                    message: CombatResults.ATTACK_NOT_DEFEATED,
                    gameState: room.gameState,
                    damage: attackResult.damage,
                    diceAttack: attackResult.diceAttackValue,
                    diceDefense: attackResult.diceDefenseValue,
                };
            } else {
                this.endCombat(roomId, attacker.id, defender.id);
                attacker.victories += 1;
                attacker.escapeAttempts = 2;
                defender.escapeAttempts = 2;
                return { message: CombatResults.ATTACK_DEFEATED, gameState: room.gameState };
            }
        } else if (action === Actions.ESCAPE) {
            const escapeCount = attacker.escapeAttempts || 2;
            if (escapeCount <= 0) {
                return { message: CombatResults.NO_MORE_ESCAPES, gameState: room.gameState };
            }

            const escapeResult = this.escape();
            attacker.escapeAttempts = escapeCount - 1;
            if (escapeResult.success) {
                attacker.escapeAttempts = 2;
                defender.escapeAttempts = 2;
                room.gameState.players = [attacker, defender];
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

    private attack(attacker: Player, defender: Player, roomId: string) {
        let attackResult = 0;
        const room = this.gameRoomService.rooms.get(roomId);
        const isDebug = room.isDebug;
        const initialAttack = attacker.stats.attack;
        const initialDefense = defender.stats.defense;
        const initialDefenderLife = defender.stats.life;
        this.logger.log(`DEFENDER LIFE: ${initialDefenderLife}`);
        const diceAttackValue = this.rollDice(initialAttack, isDebug, true);
        const diceDefenseValue = this.rollDice(initialDefense, isDebug, false);
        const damage = diceDefenseValue + BASE_STAT - (diceAttackValue + BASE_STAT);
        if (damage < 0) {
            attackResult = initialDefenderLife + damage;
        } else {
            attackResult = initialDefenderLife;
        }

        return { damage, attackResult, diceAttackValue, diceDefenseValue };
    }

    private isIce(playerId: string, roomId: string) {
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

    private rollDice(numDice: number, isDebug: boolean, isAttack: boolean): number {
        if (isDebug) {
            if (isAttack) {
                return MAX_STAT;
            } else {
                return 1;
            }
        }
        return Math.floor(Math.random() * numDice) + 1;
    }

    private escape() {
        const escapeChance = Math.random() < ESCAPE_PERCENTAGE;
        return escapeChance ? { success: true } : { success: false };
    }

    private endCombat(roomId: string, winnerId: string | null, loserId: string | null) {
        const room = this.gameRoomService.rooms.get(roomId);
        const combat = room.gameState.combat;
        room.gameState.combat = null;
        room.players.forEach((player) => {
            if (player.isIceApplied) {
                player.stats.attack += 2;
                player.stats.defense += 2;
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
                room.gameState.combat = undefined;
            }
        }
        
        
    }


}
