import { EndGameService } from '@app/services/active-game/active-game.service';
import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { TurnService } from '@app/services/turns/turn-service';
import { MOVEMENT_DELAY } from '@common/constants';
import { Grid } from '@common/interfaces';
import { BoardCell, CombatAction, MovePlayer, PlayerAction, SocketPayload, ToggleDoor } from '@common/interfaces';
import { Directions, ItemId, ItemTypes, CombatResults } from '@common/enums';
import { ActiveGameEvents, CTFEvents } from '@common/gateway-events';
import { createItem, findAvailableTerrainForItem } from '@common/shared-utils';
import { Injectable, Logger } from '@nestjs/common';
import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { VirtualPlayerService } from '@app/services/virtual-player/virtual-player.service';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { ItemGateway } from '@app/gateways/items/items.gateway';

@WebSocketGateway({ cors: true })
@Injectable()
export class GameLogicGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private gameRoomService: GameRoomService,
        private combatService: CombatService,
        private movementService: MovementService,
        private gameModeService: GameModeService,
        private turnService: TurnService,
        private endGameService: EndGameService,
        private virtualPlayerService: VirtualPlayerService,
        private itemGateway: ItemGateway,
    ) {}

    @SubscribeMessage(ActiveGameEvents.CombatStarted)
    handlePlayerAction(@MessageBody() data: PlayerAction) {
        const result = this.combatService.handleStartCombat(data.playerId, data.roomId, data.target);
        this.server.to(data.roomId).emit(ActiveGameEvents.CombatInitiated, result);
    }

    @SubscribeMessage(ActiveGameEvents.CombatAction)
    async handleCombatAction(@MessageBody() data: CombatAction) {
        const result = this.combatService.processCombatAction(data.action, data.roomId);
        this.server.to(data.roomId).emit(ActiveGameEvents.CombatUpdate, result);
        if (result && 'gameState' in result) {
            const room = this.gameRoomService.rooms.get(data.roomId);
            if (result.gameState?.combat === undefined) {
                const player = result.gameState.players[1];
                const nextPosition =
                    player.position === player.startingPoint
                        ? player.startingPoint
                        : this.combatService.findNextPlayerPosition(player.startingPoint, data.roomId);
                if (player.type) {
                    const availablePositions = findAvailableTerrainForItem(player.position, room.map.board);
                    this.itemGateway.handlePlayerDisconnected({
                        roomId: data.roomId,
                        inventory: player.inventory,
                        positions: availablePositions,
                    });
                }
                this.server.to(data.roomId).emit(ActiveGameEvents.PlayerNextPosition, { player, nextPosition });
                if (room) {
                    if (player.type) {
                        for (const item of player.inventory) {
                            if (item.id.includes(ItemTypes.FLAG)) {
                                this.gameModeService.flagDropped(data.roomId);
                                this.server.to(data.roomId).emit(CTFEvents.FlagDropped);
                            }
                        }
                    }
                    const playerIndex = room.players.findIndex((playerToFind) => playerToFind.id === player.id);
                    if (playerIndex !== -1) {
                        room.players[playerIndex].position = nextPosition;
                        room.players[playerIndex].inventory = [];
                    }
                    if (room.currentTurn && room.currentTurn.type) {
                        await this.movementService.delay(MOVEMENT_DELAY);
                        this.server.to(data.roomId).emit(ActiveGameEvents.MapRequest);
                        if (result.gameState.players[0].type && room.currentTurn.id === result.gameState.players[0].id) {
                            const virtualPlayerIndex = room.players.findIndex((playerToFind) => playerToFind.id === result.gameState.players[0].id);
                            this.virtualPlayerService.afterCombatTurn(room.players[virtualPlayerIndex], data.roomId);
                        } else {
                            this.handleEndTurn({ roomId: data.roomId });
                        }
                    }
                }
                return;
            }
            if (result.message === CombatResults.ESCAPE_SUCCEEDED && room.currentTurn && room.currentTurn.type) {
                this.handleEndTurn({ roomId: data.roomId });
            }
        }
    }

    @SubscribeMessage(ActiveGameEvents.ToggledDoor)
    handleDoorToggle(@MessageBody() data: ToggleDoor) {
        const room = this.gameRoomService.rooms.get(data.roomId);

        if (!room.globalStats.doorsUsed.some((tile) => tile.x === data.position.x && tile.y === data.position.y)) {
            room.globalStats.doorsUsed.push(data.position);
        }

        data.player = this.gameRoomService.rooms.get(data.roomId).currentTurn;
        this.server.to(data.roomId).emit(ActiveGameEvents.DoorUpdate, data);
    }

    @SubscribeMessage(ActiveGameEvents.MovePlayer)
    async handleMovePlayer(@MessageBody() data: MovePlayer) {
        const movingPlayer = data.player;
        let playerInRoom;
        let nextPosition;

        this.server.to(data.roomId).emit(ActiveGameEvents.PlayerStartedMoving);

        for (let i = 0; i < data.path.positions.length; i++) {
            const room = this.gameRoomService.rooms.get(data.roomId);
            if (!room) return;
            playerInRoom = room.players.find((player) => player.id === movingPlayer.id);

            nextPosition = data.path.positions[i];
            const tile = data.grid.board[nextPosition.x][nextPosition.y];
            const prevPosition = i > 0 ? data.path.positions[i - 1] : movingPlayer.position;
            movingPlayer.position = prevPosition;

            if (nextPosition.x > prevPosition.x) movingPlayer.lastDirection = Directions.RIGHT;
            else if (nextPosition.x < prevPosition.x) movingPlayer.lastDirection = Directions.LEFT;

            await this.movementService.delay(MOVEMENT_DELAY);

            if (!room || !playerInRoom) {
                this.server.to(data.roomId).emit(ActiveGameEvents.PlayerDisconnect, { playerId: movingPlayer.id });
                break;
            }

            this.server.to(data.roomId).emit(ActiveGameEvents.PlayerNextPosition, { player: movingPlayer, nextPosition });

            this.endGameService.setTilesVisitedPercentage(room, playerInRoom, nextPosition, data.grid);

            movingPlayer.position = nextPosition;

            if (!data.isRightClick) {
                this.movementService.decreaseSpeed(movingPlayer, data.grid, nextPosition);
            }

            if (tile.item.name && !tile.item.name.includes(ItemTypes.STARTING_POINT)) {
                if (tile.item.name.includes(ItemTypes.FLAG)) {
                    if (!room.globalStats.flagHolders.some((id) => id === playerInRoom.id)) {
                        room.globalStats.flagHolders.push(playerInRoom.id);
                    }
                }
                const item = createItem(tile.item.name as ItemId, tile.item.description);
                if (!playerInRoom.inventory) {
                    playerInRoom.inventory = [];
                }
                playerInRoom.inventory.push(item);
                this.server.to(data.roomId).emit(ActiveGameEvents.ItemPickedUp, {
                    item: item,
                    itemPosition: movingPlayer.position,
                    playerId: movingPlayer.id,
                });
                this.server.to(data.roomId).emit(ActiveGameEvents.PlayerNextPosition, {
                    player: movingPlayer,
                    nextPosition: movingPlayer.position,
                });
                playerInRoom.playerStats.nItemsCollected++;
                break;
            }
            const winningTeam = this.gameModeService.checkFlagCaptured(data.roomId, movingPlayer);
            if (winningTeam) {
                this.server.to(data.roomId).emit(CTFEvents.FlagCaptured, { winningTeam });
                break;
            }
        }

        if (playerInRoom) {
            playerInRoom.position = nextPosition;
        }

        this.server.to(data.roomId).emit(ActiveGameEvents.PlayerStoppedMoving);
    }

    @SubscribeMessage(ActiveGameEvents.NextTurn)
    handleEndTurn(@MessageBody() data: SocketPayload) {
        const room = this.gameRoomService.rooms.get(data.roomId);
        if (!room) return;

        const currentPlayer = this.turnService.nextTurn(data.roomId);
        if (!currentPlayer) {
            Logger.warn(`No active player found for room ${data.roomId}`);
            return;
        }
        if (currentPlayer.type) {
            this.server.to(data.roomId).emit(ActiveGameEvents.MapRequest);
            this.virtualPlayerService.turnAction(data.roomId, currentPlayer);
        }
        room.globalStats.totalTurns++;
        this.server.to(data.roomId).emit(ActiveGameEvents.TurnUpdate, { player: currentPlayer });
    }

    @SubscribeMessage(ActiveGameEvents.FetchStats)
    handleEndGame(@MessageBody() data: { roomId: string; grid: Grid }) {
        const room = this.gameRoomService.rooms.get(data.roomId);
        if (!room) return;

        const players = room.players;
        const allPlayers = room.disconnectedPlayers?.length > 0 ? [...players, ...room.disconnectedPlayers] : [...players];

        this.endGameService.setPlayersStats(allPlayers);
        this.endGameService.setGlobalStats(data.grid, room);

        this.server.to(data.roomId).emit(ActiveGameEvents.GameEnded, { players: allPlayers, globalStats: room.globalStats });
    }

    @SubscribeMessage(ActiveGameEvents.MapRequest)
    handleMapRequest(@MessageBody() data: { roomId: string; map: BoardCell[][] }) {
        this.gameRoomService.rooms.get(data.roomId).map.board = data.map;
    }
}
