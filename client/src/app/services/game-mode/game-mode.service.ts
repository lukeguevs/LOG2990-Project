import { Injectable } from '@angular/core';
import { GameModes } from '@common/enums';
import { BoardCell, Player, Team } from '@common/interfaces';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents } from '@common/gateway-events';

@Injectable({
    providedIn: 'root',
})
export class GameModeService {
    private _gameMode: GameModes;
    private _teams: Team[];

    constructor(private playerService: PlayerService, private socketService: SocketService) {}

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

    sendMap(map: BoardCell[][]) {
        this.socketService.sendMessage<{ roomId: string; map: BoardCell[][] }>(ActiveGameEvents.MapRequest, {
            roomId: this.playerService.roomId,
            map,
        });
    }
}
