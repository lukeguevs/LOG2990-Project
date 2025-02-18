import { CreateGameDto } from '@app/model/dto/create-game.dto';
import { GameState, Player } from '@common/interfaces';
import { Injectable } from '@nestjs/common';
import { GameRoomService } from '../game-room/game-room.service';
import { BoardService } from '../game/game.service';
const ESCAPE_PERCENTAGE = 0.3;


@Injectable()
export class GameService {
    private gameState: GameState = { players: [], activePlayerId: '', doors: [] };
    private gameRoom: GameRoomService;
    private boardService: BoardService;
    public roomId: string;
    
    getPlayers(roomId: string){
        const rooms = this.gameRoom.rooms;
        const roomData = rooms.get(roomId);
        this.gameState.players = roomData.players;
        this.roomId = roomId;
    }

    async getGame(){
        const rooms = this.gameRoom.rooms;
        const roomData = rooms.get(this.roomId);
        const mapId = roomData.mapId;
        return await this.boardService.getGameById(mapId);
    }


    async placePlayersRandomly(players: Player[]): Promise<CreateGameDto> {
        const game = await this.getGame(); 
        const board = game.board; 
        this.shuffleArray(this.gameState.players);

        return game;
    }

    private shuffleArray(array: any[]): void {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]]; 
        }
    }

    processPlayerAction(playerId: string, action: string, targetPosition?: { x: number; y: number }) {
        if (this.gameState.activePlayerId !== playerId) return { error: 'Not your turn' };

        const player = this.gameState.players.find((p) => p.id === playerId);
        if (!player) return { error: 'Player not found' };

        switch (action) {
            case 'openDoor':
                return this.handleOpenDoor(targetPosition);

            case 'closeDoor':
                return this.handleCloseDoor(targetPosition);

            case 'startCombat':
                return this.handleStartCombat(playerId, targetPosition);

            default:
                return this.gameState;
        }
    }

    handleOpenDoor(targetPosition?: { x: number; y: number }) {
        if (!targetPosition) return { error: 'Target position is required' };

        const door = this.gameState.doors.find((d) => d.position.x === targetPosition.x && d.position.y === targetPosition.y);
        if (door && door.state === 'closed') {
            door.state = 'open';
            return { success: 'Door opened', gameState: this.gameState };
        } else {
            return { error: 'No door at this position or already open' };
        }
    }

    handleCloseDoor(targetPosition?: { x: number; y: number }) {
        if (!targetPosition) return { error: 'Target position is required' };

        const door = this.gameState.doors.find((d) => d.position.x === targetPosition.x && d.position.y === targetPosition.y);
        if (door && door.state === 'open') {
            const playersAtDoor = this.gameState.players.filter((p) => p.position.x === targetPosition.x && p.position.y === targetPosition.y);
            if (playersAtDoor.length === 0) {
                door.state = 'closed';
                return { success: 'Door closed', gameState: this.gameState };
            } else {
                return { error: 'Cannot close door, players are on this tile' };
            }
        } else {
            return { error: 'No open door at this position' };
        }
    }

    handleStartCombat(playerId: string, targetPosition?: { x: number; y: number }) {
        if (!targetPosition) return { error: 'Target position is required' };

        const enemy = this.gameState.players.find((p) => p.position.x === targetPosition.x && p.position.y === targetPosition.y);
        if (enemy && enemy.id !== playerId) {
            this.startCombat(playerId, enemy.id);
            return { success: 'Combat started', gameState: this.gameState };
        } else {
            return { error: 'No adjacent enemy found' };
        }
    }

    startCombat(attackerId: string, defenderId: string) {
        const attacker = this.gameState.players.find((p) => p.id === attackerId);
        const defender = this.gameState.players.find((p) => p.id === defenderId);

        if (!attacker || !defender) return { error: 'Combatants not found' };

        if (!this.gameState.combat?.escapeAttempts) {
            this.gameState.combat.escapeAttempts = {};
        }

        const firstTurnPlayer =
            attacker.stats.speed > defender.stats.speed || (attacker.stats.speed === defender.stats.speed && attackerId === attackerId)
                ? attackerId
                : defenderId;

        this.gameState.combat = {
            attacker: attackerId,
            defender: defenderId,
            turn: firstTurnPlayer,
            initialStats: {
              attacker: { life: attacker.stats.life },
              defender: { life: defender.stats.life }
          },
            escapeAttempts: this.gameState.combat.escapeAttempts,
        };

        return { success: 'Combat started', gameState: this.gameState };
    }

    processCombatAction(playerId: string, action: 'attack' | 'escape') {
        const combat = this.gameState.combat;
        if (!combat || combat.turn !== playerId) return { error: 'Not your turn' };

        const attacker = this.gameState.players.find((p) => p.id === combat.attacker);
        const defender = this.gameState.players.find((p) => p.id === combat.defender);
        if (!attacker || !defender) return { error: 'Combatants not found' };

        if (action === 'attack') {
            const attackResult = this.attack(attacker, defender);
            if (attackResult.success) {
                defender.stats.life -= attackResult.damage;
                if (defender.stats.life <= 0) {
                    this.endCombat(attacker.id, defender.id);
                    attacker.victories += 1;
                    return { success: 'Attack succeeded, player defeated', gameState: this.gameState };
                }
            }
        } else if (action === 'escape') {
            const escapeCount = combat.escapeAttempts[playerId] || 0;
            if (escapeCount >= 2) {
                return { error: 'Escape attempts exceeded, try again next combat' };
            }

            const escapeResult = this.escape();
            if (escapeResult.success) {
                combat.escapeAttempts[playerId] = escapeCount + 1;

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
        const attackValue = attacker.stats.attack;
        const defenseValue = defender.stats.defense;
        const damage = attackValue - defenseValue;
        return damage > 0 ? { success: true, damage } : { success: false };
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
