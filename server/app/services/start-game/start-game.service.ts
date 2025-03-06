import { CreateGameDto } from '@app/model/dto/create-game.dto';
import { GameService } from '@app/services/action-logic/action-logic.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { BoardService } from '@app/services/game/game.service';
import { ItemTypes } from '@common/constants';
import { Grid, Player } from '@common/interfaces';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class StartGameService {
    private _roomId: string;
    private players: Player[];
    private playerStartingPoints: Map<string, { x: number; y: number }> = new Map();

    constructor(
        private gameService: GameService,
        private gameRoom: GameRoomService,
        private boardService: BoardService,
        private logger: Logger,
    ) {}

    get roomId() {
        return this._roomId;
    }
    getPlayers() {
        return this.players;
    }
    initPlayers(roomId: string) {
        const rooms = this.gameRoom.rooms;
        const roomData = rooms.get(roomId);
        this.players = roomData.players;
        this.gameService.initGame(this.players);
        this._roomId = roomId;
    }

    getStartingPoint(playerId: string): { x: number; y: number } | undefined {
        return this.playerStartingPoints.get(playerId);
    }

    async getGame() {
        const rooms = this.gameRoom.rooms;
        const roomData = rooms.get(this._roomId);
        const mapId = roomData.mapId;
        return await this.boardService.getGameById(mapId);
    }

    async placePlayersOnSP(): Promise<CreateGameDto> {
        const game = await this.getGame();
        const board = game.board;
        const shuffledPlayers = this.shuffleArray(this.players);

        for (let rowIndex = 0; rowIndex < board.length; rowIndex++) {
            const row = board[rowIndex];
            for (let colIndex = 0; colIndex < row.length; colIndex++) {
                const cell = row[colIndex];
                if (cell.item?.name.includes(ItemTypes.STARTING_POINT) && shuffledPlayers.length > 0) {
                    const player = shuffledPlayers.shift();
                    if (player) {
                        cell.player = player;
                        this.playerStartingPoints.set(player.id, { x: rowIndex, y: colIndex });
                        player.position = { x: rowIndex, y: colIndex };
                        this.logger.log('Player position:', player.position);
                        this.logger.log(`Player name: ${player.name} `);
                    }
                }
            }
        }

        return game as Grid;
    }

    private shuffleArray<Player>(array: Player[]): Player[] {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}
