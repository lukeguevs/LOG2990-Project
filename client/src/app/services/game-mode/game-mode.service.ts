import { Injectable } from '@angular/core';
import { GameModes } from '@common/enums';
import { Player, Team } from '@common/interfaces';
import { PlayerService } from '@app/services/player/player.service';
import { Position } from '@common/types';
// import { SocketService } from '@app/services/socket/socket.service';

@Injectable({
    providedIn: 'root',
})
export class GameModeService {
    private _gameMode: GameModes;
    private _teams: Team[];
    private _flagEnd: Position | undefined;
    private _isFlagTaken: boolean;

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

    makeStartingPointGlow(x: number, y: number) {
        return this._isFlagTaken && this._flagEnd && this._flagEnd.x === x && this._flagEnd.y === y;
    }

    isCtf() {
        return this._gameMode === GameModes.CTF && this._teams;
    }

    // private setUpCTFListeners() {
    //     this.socketService.on('flagTaken', () => {
    //         this._isFlagTaken = true;
    //         // this._flagEnd = flagTaken.flagEnd;
    //     });
    //     this.socketService.on('flagDropped', () => {
    //         this._isFlagTaken = false;
    //         // this,_flagEnd = undefined;
    //     });
    //     this.socketService.on('flagReturned', () => {
    //         this._isFlagTaken = false;
    //         // this._flagEnd = undefined;
    //         // win for team go to gameOverService
    //     });
    // }
    //
    // private removeCTFListeners() {
    //     this.socketService.off('flagTaken');
    //     this.socketService.off('flagDropped');
    //     this.socketService.off('flagReturned');
    // }
}
