import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { GridInfo } from '@app/interfaces/item-search-interface';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { TimerService } from '@app/services/time/time.service';
import { TURN_DELAY } from '@common/constants';
import { Actions, GameModes, ItemTypes, VirtualPlayerTypes } from '@common/enums';
import { Grid, Player, RoomData } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import {
    ATTACK_DECISION_TIME,
    ITEM_INFO,
    MILLISECOND_MULTIPLIER,
    THINKING_TIME,
    VirtualSeek,
} from '@app/services/virtual-player/virtual-player-utils';
import { VirtualMovementService } from '@app/services/virtual-player/virtual-movement-service/virtual-player-movement.service';

@Injectable()
export class VirtualPlayerService implements OnModuleInit {
    private gameLogicGateway: GameLogicGateway;

    constructor(
        private moduleRef: ModuleRef,
        private gameRoomService: GameRoomService,
        private timeService: TimerService,
        private gameModeService: GameModeService,
        private virtualMovement: VirtualMovementService,
    ) {}

    onModuleInit() {
        this.gameLogicGateway = this.moduleRef.get(GameLogicGateway);
    }

    turnAction(roomId: string, player: Player) {
        setTimeout(
            async () => {
                try {
                    const room = this.gameRoomService.rooms.get(roomId);
                    if (!room) return;
                    room.map.board[player.position.x][player.position.y].player = undefined;
                    player.stats.speed = player.stats.maxSpeed;
                    player.inventory = player.inventory ?? [];
                    const gridInfo: GridInfo = {
                        grid: room.map,
                        roomId,
                    };
                    player.seekResult = { hasActionsLeft: true, hasOpenedDoor: false };
                    if (!(await this.captureTheFlagSequence(room, player, gridInfo))) await this.virtualPlayerTurnSequence(player, gridInfo, room);
                } catch (error) {
                    Logger.log(error);
                    this.gameLogicGateway.handleEndTurn({ roomId });
                }
            },
            TURN_DELAY * MILLISECOND_MULTIPLIER + THINKING_TIME * (1 + Math.random()),
        );
    }

    combatAnswer(virtualPlayer: Player, roomId: string) {
        setTimeout(
            async () => {
                if (this.shouldEscape(virtualPlayer)) {
                    this.gameLogicGateway.handleCombatAction({
                        playerId: virtualPlayer.id,
                        action: Actions.ESCAPE,
                        roomId,
                    });
                } else {
                    this.gameLogicGateway.handleCombatAction({
                        playerId: virtualPlayer.id,
                        action: Actions.ATTACK,
                        roomId,
                    });
                }
            },
            TURN_DELAY * MILLISECOND_MULTIPLIER * Math.random() + ATTACK_DECISION_TIME,
        );
    }

    afterCombatTurn(player: Player, roomId: string) {
        setTimeout(async () => {
            try {
                const room = this.gameRoomService.rooms.get(roomId);
                if (!room) return;

                const gridInfo: GridInfo = {
                    grid: room.map,
                    roomId,
                };
                player.seekResult.hasActionsLeft = false;
                player.seekResult.hasOpenedDoor = true;
                if (!(await this.captureTheFlagSequence(room, player, gridInfo))) {
                    await this.virtualPlayerTurnSequence(player, gridInfo, room);
                }
            } catch (error) {
                this.gameLogicGateway.handleEndTurn({ roomId });
            }
        }, TURN_DELAY * MILLISECOND_MULTIPLIER);
    }

    private getPlayerPositions(grid: Grid, excludedPlayers: string[]): Position[] {
        const positions: Position[] = [];
        for (let x = 0; x < grid.board.length; x++) {
            for (let y = 0; y < grid.board[x].length; y++) {
                const player = grid.board[x][y].player;
                if (player && !excludedPlayers.includes(player.id)) {
                    positions.push({ x, y });
                }
            }
        }
        return positions;
    }

    private getItemPositions(grid: Grid, lookingForOffensiveItems: boolean): Position[] {
        const positions: Position[] = [];

        for (let x = 0; x < grid.board.length; x++) {
            for (let y = 0; y < grid.board[x].length; y++) {
                const item = grid.board[x][y].item;
                if (!item.name || item.name.includes(ItemTypes.STARTING_POINT)) continue;
                if (item.name.includes(ItemTypes.FLAG)) {
                    return [{ x, y }];
                }
                if (ITEM_INFO.get(item.name) === lookingForOffensiveItems) {
                    positions.push({ x, y });
                }
            }
        }
        return positions;
    }

    private async seekDirectPlayerOrItems(offensiveSeek: VirtualSeek) {
        if (offensiveSeek.player.seekResult.hasActionsLeft) {
            if (await this.seekPlayers(offensiveSeek, offensiveSeek.player.stats.speed)) {
                return;
            }
        }
        while (await this.seekItems(offensiveSeek.player, offensiveSeek.gridInfo, true)) {
            if (offensiveSeek.player.inventory.length > 1) {
                break;
            }
        }
        return;
    }

    private async seekItems(player: Player, gridInfo: GridInfo, isOffensive: boolean, isLookingForFlag?: boolean): Promise<boolean> {
        if (player.stats.speed === 0) return false;
        const itemPositions = this.getItemPositions(gridInfo.grid, isOffensive);
        if (!itemPositions) {
            return false;
        }
        let pathToItem = this.virtualMovement.findPathToExactPosition(player, gridInfo.grid, itemPositions, isLookingForFlag);
        if (!pathToItem) {
            if (isLookingForFlag) {
                pathToItem = this.virtualMovement.findNearestPath(player, gridInfo.grid, itemPositions, Infinity);
            } else return false;
        }
        return !(await this.virtualMovement.moveVirtualPlayer({
            gridInfo,
            player,
            path: pathToItem,
        }));
    }

    private async seekDefenseItems(player: Player, gridInfo: GridInfo): Promise<boolean> {
        if (player.inventory.length === 2) return true;
        while (await this.seekItems(player, gridInfo, false)) {
            if (player.inventory.length > 1) {
                return true;
            }
        }
        while (await this.seekItems(player, gridInfo, true)) {
            if (player.inventory.length > 1) {
                return true;
            }
        }

        return false;
    }

    private async seekPlayers(offensiveSeek: VirtualSeek, speed: number = Infinity) {
        const excludedPlayers: string[] = offensiveSeek.room.players
            .filter(
                (playerToFind) =>
                    playerToFind.id === offensiveSeek.player.id ||
                    this.gameModeService.isPartOfTeam(offensiveSeek.player, playerToFind, offensiveSeek.room.teams),
            )
            .map((playerToFind) => playerToFind.id);

        const playerPositions = this.getPlayerPositions(offensiveSeek.room.map, excludedPlayers);
        const target = this.virtualMovement.findNearestPath(offensiveSeek.player, offensiveSeek.room.map, playerPositions, speed);

        if (!target || target.positions.length === 0) {
            if (speed !== Infinity) {
                return;
            }
            this.gameLogicGateway.handleEndTurn({ roomId: offensiveSeek.roomId });
            return;
        }

        await this.virtualMovement.moveVirtualPlayer({
            gridInfo: {
                roomId: offensiveSeek.roomId,
                grid: offensiveSeek.room.map,
            },
            player: offensiveSeek.player,
            path: target,
        });

        const adjacentPlayer = this.checkAdjacentPlayers(offensiveSeek.player, offensiveSeek.room);
        if (adjacentPlayer && offensiveSeek.player.seekResult.hasActionsLeft) {
            await this.handleCombatEncounter(offensiveSeek.roomId, offensiveSeek.player, adjacentPlayer);
            offensiveSeek.player.seekResult.hasActionsLeft = false;
            return true;
        }

        return;
    }

    private async handleCombatEncounter(roomId: string, attacker: Player, defender: Player) {
        const players = this.gameRoomService.rooms.get(roomId).players;
        const playerIndex = players.findIndex((playerToFind) => playerToFind.id === attacker.id);
        players[playerIndex] = attacker;
        this.timeService.stopTimer({ roomId, isCombat: true });
        await this.virtualMovement.delay(TURN_DELAY * MILLISECOND_MULTIPLIER);
        this.combatAction(roomId, attacker, defender);
    }

    private combatAction(roomId: string, attacker: Player, defender: Player) {
        this.gameLogicGateway.handlePlayerAction({
            roomId,
            playerId: attacker.id,
            target: defender,
            action: Actions.ATTACK,
        });
    }

    private checkAdjacentPlayers(player: Player, room: RoomData): Player | undefined {
        if (room.teams) {
            return this.virtualMovement.checkAdjacentPositions(player.position, room.map, (_, cell) =>
                cell.player &&
                room.players.some(
                    (playerToFind) =>
                        playerToFind.id === cell.player?.id &&
                        cell.player?.id !== player.id &&
                        !this.gameModeService.isPartOfTeam(player, cell.player, room.teams),
                )
                    ? cell.player
                    : undefined,
            );
        } else {
            return this.virtualMovement.checkAdjacentPositions(player.position, room.map, (_, cell) =>
                cell.player && cell.player.id !== player.id ? cell.player : undefined,
            );
        }
    }

    private shouldEscape(player: Player): boolean {
        return player.type === VirtualPlayerTypes.DEFENSIVE && (player.escapeAttempts ?? 1) > 0 && player.stats.life !== player.stats.maxLife;
    }

    private async virtualPlayerTurnSequence(player: Player, gridInfo: GridInfo, room: RoomData) {
        if (player.type === VirtualPlayerTypes.DEFENSIVE) {
            await this.defensiveSequence(player, gridInfo, room);
        } else {
            await this.aggressiveSequence(player, gridInfo, room);
        }
        if (player.seekResult.hasActionsLeft || player.seekResult.hasOpenedDoor) {
            this.gameLogicGateway.handleEndTurn({ roomId: gridInfo.roomId });
        }
    }
    private async defensiveSequence(player: Player, gridInfo: GridInfo, room: RoomData) {
        await this.seekDefenseItems(player, gridInfo);
        await this.seekPlayers({
            roomId: gridInfo.roomId,
            player,
            room,
        });
    }

    private async aggressiveSequence(player: Player, gridInfo: GridInfo, room: RoomData) {
        await this.seekDirectPlayerOrItems({
            player,
            gridInfo,
            room,
            roomId: gridInfo.roomId,
        });
        await this.seekPlayers({
            roomId: gridInfo.roomId,
            player,
            room,
        });
    }

    private async captureTheFlagSequence(room: RoomData, player: Player, gridInfo: GridInfo) {
        if (room.map.gameMode === GameModes.CTF) {
            if (!room.flagHolderId) {
                return await this.getFlagSequence(player, gridInfo, room);
            } else {
                return await this.flagTakenSequence(room, player, gridInfo);
            }
        }
    }
    private isOpponentOnStartingPoint(player: Player, gridInfo: GridInfo, room: RoomData) {
        return (
            this.virtualMovement.getAdjacentPositions(player.position).includes(player.startingPoint) &&
            gridInfo.grid.board[player.startingPoint.x][player.startingPoint.y].player &&
            !this.gameModeService.isPartOfTeam(player, gridInfo.grid.board[player.startingPoint.x][player.startingPoint.y].player, room.teams)
        );
    }
    private async hasFlagSequence(player: Player, gridInfo: GridInfo, room: RoomData) {
        if (this.hasFlag(player)) {
            let path = this.virtualMovement.findPathToExactPosition(player, room.map, [player.startingPoint], true);
            if (!path) path = this.virtualMovement.findNearestPath(player, room.map, [player.startingPoint], Infinity);
            await this.virtualMovement.moveVirtualPlayer({ gridInfo, path, player });
            if (this.isOpponentOnStartingPoint(player, gridInfo, room)) {
                this.timeService.stopTimer({ roomId: gridInfo.roomId });
                this.combatAction(gridInfo.roomId, player, gridInfo.grid.board[player.startingPoint.x][player.startingPoint.y].player);
                return true;
            }
        }
        if (this.hasFlagAndIsNotAtGoal(player)) this.gameLogicGateway.handleEndTurn({ roomId: gridInfo.roomId });
        return true;
    }
    private hasFlagAndIsNotAtGoal(player: Player) {
        return player.position.x !== player.startingPoint.x || player.position.y !== player.startingPoint.y || this.hasFlag(player);
    }
    private hasFlag(player: Player) {
        return player.inventory.some((item) => item.id.includes(ItemTypes.FLAG));
    }
    private async getFlagSequence(player: Player, gridInfo: GridInfo, room: RoomData) {
        await this.seekItems(player, gridInfo, true, true);
        return await this.hasFlagSequence(player, gridInfo, room);
    }
    private async flagTakenSequence(room: RoomData, player: Player, gridInfo: GridInfo) {
        const flagHolder = room.players.find((playerToFind) => playerToFind.id === room.flagHolderId);
        if (room.flagHolderId === player.id) {
            return await this.hasFlagSequence(player, gridInfo, room);
        } else if (!this.gameModeService.isPartOfTeam(player, flagHolder, room.teams)) {
            return await this.flagTakenByOpponentSequence(player, gridInfo, room, flagHolder);
        }
    }
    private async flagTakenByOpponentSequence(player: Player, gridInfo: GridInfo, room: RoomData, flagHolder: Player) {
        if (player.type === VirtualPlayerTypes.DEFENSIVE) {
            await this.flagTakenDefensive(player, gridInfo, room, flagHolder);
        } else {
            await this.flagTakenOffensive(player, gridInfo, room, flagHolder);
        }
        return true;
    }
    private async flagTakenDefensive(player: Player, gridInfo: GridInfo, room: RoomData, flagHolder: Player) {
        let path = this.virtualMovement.findPathToExactPosition(player, room.map, [flagHolder.startingPoint], true);
        if (!path) path = this.virtualMovement.findNearestPath(player, room.map, [player.startingPoint], Infinity);
        await this.virtualMovement.moveVirtualPlayer({ gridInfo, path, player });
        this.gameLogicGateway.handleEndTurn({ roomId: gridInfo.roomId });
    }
    private async flagTakenOffensive(player: Player, gridInfo: GridInfo, room: RoomData, flagHolder: Player) {
        const path = this.virtualMovement.findNearestPath(player, room.map, [flagHolder.position], Infinity);
        await this.virtualMovement.moveVirtualPlayer({ gridInfo, path, player });
        const adjacentPlayer = this.checkAdjacentPlayers(player, room);
        if (adjacentPlayer && player.seekResult.hasActionsLeft) {
            await this.handleCombatEncounter(gridInfo.roomId, player, adjacentPlayer);
            player.seekResult.hasActionsLeft = false;
        } else {
            this.gameLogicGateway.handleEndTurn({ roomId: gridInfo.roomId });
        }
    }
}
