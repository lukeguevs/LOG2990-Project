import { CreateGameDto } from '@app/model/dto/create-game.dto';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { BoardService } from '@app/services/game/game.service';
import { ItemTypes } from '@common/enums';
import { Player } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable } from '@nestjs/common';

@Injectable()
export class StartGameService {

    constructor(
        private gameRoom: GameRoomService,
        private boardService: BoardService,
    ) {}

    async getGame(roomId: string) {
        const roomData = this.gameRoom.rooms.get(roomId);
        return await this.boardService.getGameById(roomData.mapId);
    }

    async placePlayersOnStartingPoints(roomId: string): Promise<CreateGameDto | null> {
        const game = await this.getGame(roomId);

        const board = game.board;
        const roomPlayers = this.gameRoom.rooms.get(roomId).players;

        const shuffledPlayers = this.shuffleArray(Array.from(roomPlayers));

        for (let rowIndex = 0; rowIndex < board.length; rowIndex++) {
            const row = board[rowIndex];
            for (let colIndex = 0; colIndex < row.length; colIndex++) {
                const cell = row[colIndex];
                const item = cell.item;
                if (item.name.includes(ItemTypes.STARTING_POINT) && shuffledPlayers.length > 0) {
                    const player = shuffledPlayers.shift();
                    if (player) {
                        cell.player = player;
                        this.gameRoom.setStartingPoints(roomId,{ x: rowIndex, y: colIndex }, player);
                    }
                }
            }
        }

        return game;
    }

    private shuffleArray<T>(array: T[]): T[] {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}
