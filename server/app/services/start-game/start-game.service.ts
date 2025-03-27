import { PlayersStarters } from '@app/interfaces/start-game-interfaces';
import { CreateGameDto } from '@app/model/dto/create-game.dto';
import { BoardService } from '@app/services/board/board.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { GROUPED_ITEMS } from '@common/constants';
import { ItemCategory, ItemId, ItemTypes, GameModes } from '@common/enums';
import { BoardCell, Coords } from '@common/interfaces';
import { Injectable } from '@nestjs/common';

@Injectable()
export class StartGameService {
    constructor(
        private gameRoom: GameRoomService,
        private boardService: BoardService,
    ) {}

    getTeams(roomId: string) {
        const room = this.gameRoom.rooms.get(roomId);
        if (room.map.gameMode === GameModes.CTF) {
            const players = this.shuffleArray(room.players);

            const midpoint = Math.ceil(players.length / 2);
            const team1 = players.slice(0, midpoint);
            const team2 = players.slice(midpoint);

            return [team1, team2];
        } else {
            return undefined;
        }
    }

    async getGame(roomId: string) {
        const roomData = this.gameRoom.rooms.get(roomId);
        return await this.boardService.getGameById(roomData.mapId);
    }

    async placePlayersOnStartingPoints(roomId: string): Promise<CreateGameDto | null> {
        const game = await this.getGame(roomId);
        const board = game.board;
        const roomPlayers = this.gameRoom.rooms.get(roomId).players;
        const shuffledPlayers = this.shuffleArray(Array.from(roomPlayers));
        this.placeRandomItems(board);

        const startingPoints: Coords[] = [];
        for (let rowIndex = 0; rowIndex < board.length; rowIndex++) {
            for (let colIndex = 0; colIndex < board[rowIndex].length; colIndex++) {
                if (board[rowIndex][colIndex].item.name.includes(ItemTypes.STARTING_POINT)) {
                    startingPoints.push({ row: rowIndex, col: colIndex });
                }
            }
        }

        const shuffledStartingPoints = this.shuffleArray(startingPoints);

        this.removeUnusedStartingPoints(board, { players: shuffledPlayers, startingPoints: shuffledStartingPoints }, roomId);

        return game;
    }

    private placeRandomItems(board: BoardCell[][]) {
        const itemIds = Object.values(ItemId).filter(id =>
            /^item-[1-6]-/.test(id)
        );

        for (let rowIndex = 0; rowIndex < board.length; rowIndex++) {
            for (let colIndex = 0; colIndex < board[rowIndex].length; colIndex++) {
                const cell = board[rowIndex][colIndex];

                if (cell.item && cell.item.description.includes(ItemCategory.RANDOM)) {
                    const randomIndex = Math.floor(Math.random() * itemIds.length);
                    cell.item.name = itemIds[randomIndex];
                    cell.item.description = this.getTooltipById(itemIds[randomIndex]);
                }
            }
        }
    }

    private getTooltipById(itemId: ItemId): string | undefined {
        for (const group of GROUPED_ITEMS) {
            for (const section of group.sections) {
                for (const row of section.items) {
                    for (const item of row) {
                        if (item.id === itemId) {
                            return item.tooltip;
                        }
                    }
                }
            }
        }
        return undefined;
    }

    private shuffleArray<T>(array: T[]): T[] {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    private removeUnusedStartingPoints(board: BoardCell[][], playerStarters: PlayersStarters, roomId: string): void {
        for (let i = 0; i < playerStarters.players.length && i < playerStarters.startingPoints.length; i++) {
            const player = playerStarters.players[i];
            const point = playerStarters.startingPoints[i];
            board[point.row][point.col].player = player;
            this.gameRoom.setStartingPoints(roomId, { x: point.row, y: point.col }, player);
        }

        for (let i = playerStarters.players.length; i < playerStarters.startingPoints.length; i++) {
            const point = playerStarters.startingPoints[i];
            board[point.row][point.col].item.name = '';
            board[point.row][point.col].item.description = '';
        }
    }
}
