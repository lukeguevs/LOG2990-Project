import { CreateGameDto } from '@app/model/dto/create-game.dto';
import { BoardService } from '@app/services/board/board.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { ItemTypes } from '@common/enums';
import { Injectable } from '@nestjs/common';
import { BoardCell, Coords } from '@common/interfaces';
import { PlayersStarters } from '@app/interfaces/start-game-interfaces';

@Injectable()
export class StartGameService {
    constructor(
        private gameRoom: GameRoomService,
        private boardService: BoardService,
    ) {}

    async getGame(roomId: string) {
        const roomData = this.gameRoom.rooms.get(roomId);
        // this.gameRoom.setGameState(roomId);
        return await this.boardService.getGameById(roomData.mapId);
    }

    async placePlayersOnStartingPoints(roomId: string): Promise<CreateGameDto | null> {
        const game = await this.getGame(roomId);
        const board = game.board;
        const roomPlayers = this.gameRoom.rooms.get(roomId).players;
        const shuffledPlayers = this.shuffleArray(Array.from(roomPlayers));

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
