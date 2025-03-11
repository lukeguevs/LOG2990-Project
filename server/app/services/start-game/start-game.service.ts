import { CreateGameDto } from '@app/model/dto/create-game.dto';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { BoardService } from '@app/services/game/game.service';
import { ItemTypes } from '@common/enums';
import { Grid, Player } from '@common/interfaces';
import { Injectable } from '@nestjs/common';
import { CombatService } from '@app/services/combat-logic/combat-logic.service';

@Injectable()
export class StartGameService {
    private _roomId: string;
    private _players: Player[];
    private playerStartingPoints: Map<string, { x: number; y: number }> = new Map();

    constructor(
        private combatService: CombatService,
        private gameRoom: GameRoomService,
        private boardService: BoardService,
    ) {}

    get roomId() {
        return this._roomId;
    }

    get players() {
        return this._players;
    }

    set players(players: Player[]) {
        this._players = players;
    }

    set roomId(roomId: string) {
        this._roomId = roomId;
    }

    setPlayerStartingPoint(playerId: string, position: { x: number; y: number }) {
        this.playerStartingPoints.set(playerId, position);
    }

    getStartingPoint(playerId: string): { x: number; y: number } | undefined {
        return this.playerStartingPoints.get(playerId);
    }
    initPlayers(roomId: string) {
        const rooms = this.gameRoom.rooms;
        const roomData = rooms.get(roomId);
        this.players = [...roomData.players];
        this.combatService.initGame(this.players);
        this._roomId = roomId;
    }

    async getGame() {
        const rooms = this.gameRoom.rooms;
        const roomData = rooms.get(this._roomId);
        const mapId = roomData.mapId;
        return await this.boardService.getGameById(mapId);
    }

    async placePlayersOnStartingPoints(): Promise<CreateGameDto> {
        const game = await this.getGame();
        const board = game.board;
        const shuffledPlayers = this.shuffleArray(this.players);

        for (let rowIndex = 0; rowIndex < board.length; rowIndex++) {
            const row = board[rowIndex];
            for (let colIndex = 0; colIndex < row.length; colIndex++) {
                const cell = row[colIndex];
                const item = cell.item;
                if (item.name.includes(ItemTypes.STARTING_POINT) && shuffledPlayers.length > 0) {
                    const player = shuffledPlayers.shift();
                    if (player) {
                        cell.player = player;
                        this.playerStartingPoints.set(player.id, { x: rowIndex, y: colIndex });
                        player.position = { x: rowIndex, y: colIndex };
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
