import { Injectable } from '@angular/core';
import { GameModes } from '@common/enums';
import { Player, Team } from '@common/interfaces';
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
            team: teams[0],
            isOwnTeam: teams[0].some((player) => player.id === this.playerService.player.id),
        };

        const team2: Team = {
            team: teams[1],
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
}
