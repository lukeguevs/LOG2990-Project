import { Injectable } from '@angular/core';
import { GameModes, ItemTypes } from '@common/enums';
import { Grid, Player, RoomData, Team } from '@common/interfaces';
import { PlayerService } from '@app/services/player/player.service';

@Injectable({
    providedIn: 'root',
})
export class GameModeService {
    private _gameMode: GameModes;
    private _teams: Team[];

    constructor(private playerService: PlayerService) {}

    get gameMode() {
        return this._gameMode;
    }
    get teams() {
        return this._teams;
    }
    set gameMode(mode: GameModes) {
        this._gameMode = mode;
    }

    setTeams(teams: Player[][]): void {
        const team1: Team = {
            players: teams[0],
            isOwnTeam: teams[0].some((player) => player.id === this.playerService.player.id),
        };

        const team2: Team = {
            players: teams[1],
            isOwnTeam: teams[1].some((player) => player.id === this.playerService.player.id),
        };

        this._teams = [team1, team2];
    }

    canStartGame(numberOfPlayers?: number) {
        if (this._gameMode === GameModes.CTF && numberOfPlayers) {
            return numberOfPlayers % 2 === 0;
        } else {
            return true;
        }
    }

    getTeamNumber(playerId: string) {
        const team = this._teams[0];
        for (const player of team.players) {
            if (player.id === playerId) {
                return 1;
            }
        }
        return 2;
    }

    isPartOfOwnTeam(playerId: string) {
        return this._teams[this.getTeamNumber(playerId) - 1].isOwnTeam;
    }

    makeStartingPointGlow(row: number, col: number, grid: Grid, room?: RoomData) {
        // let startingPoint: Position;
        // for (const player of room.players) {
        //     if (player.inventory) {
        //         for (const item of player.inventory) {
        //             if (item.includes(ItemTypes.FLAG)) {
        //                 startingPoint = player.startingPoint;
        //             }
        //         }
        //     }
        // }
        // return this.isCtf() && startingPoint.x === row && startingPoint.y === col;
        return grid.board[row][col].item.name.includes(ItemTypes.STARTING_POINT);
    }

    isCtf() {
        return this.gameMode === GameModes.CTF && this._teams;
    }
}
