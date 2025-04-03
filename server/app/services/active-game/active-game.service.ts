import { FULL_PERCENT } from '@common/constants';
import { TileTypes } from '@common/enums';
import { Grid, Player, RoomData } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable } from '@nestjs/common';

@Injectable()
export class EndGameService {
    setPlayersStats(allPlayers: Player[]) {
        for (let player of allPlayers) {
            player.playerStats.nVictories = player.victories;
        }
    }

    setGlobalStats(grid: Grid, room: RoomData) {
        const totalDoors = this.findTotalDoors(grid);
        if (totalDoors > 0) room.globalStats.doorsUsedPercent = (room.globalStats.doorsUsed.length / totalDoors) * FULL_PERCENT;
        room.globalStats.duration = this.getDuration(room);
    }

    setTilesVisitedPercentage(room: RoomData, movingPlayer: Player, nextPosition: Position, grid: Grid) {
        const totalValidTiles = this.getTotalValidTiles(grid);

        if (!room || !movingPlayer) return;

        if (!movingPlayer.playerStats.tilesVisited.some((tile) => tile.x === nextPosition.x && tile.y === nextPosition.y)) {
            movingPlayer.playerStats.tilesVisited.push(nextPosition);

            if (grid) {
                const percentage = (movingPlayer.playerStats.tilesVisited.length / totalValidTiles) * FULL_PERCENT;
                movingPlayer.playerStats.tilesVisitedPercentage = parseFloat(percentage.toFixed(2));
            }
        }
        if (!room.globalStats.tilesVisited.some((tile) => tile.x === nextPosition.x && tile.y === nextPosition.y)) {
            room.globalStats.tilesVisited.push(nextPosition);

            if (grid) {
                const percentage = (room.globalStats.tilesVisited.length / totalValidTiles) * FULL_PERCENT;
                room.globalStats.tilesVisitedPercentage = parseFloat(percentage.toFixed(2));
            }
        }
    }

    getDuration(room: RoomData): number {
        if (room && room.startTime) {
            const endTime = new Date();
            return endTime.getTime() - room.startTime.getTime();
        } else return 0;
    }

    private getTotalValidTiles(grid: Grid): number {
        let validTiles = 0;

        for (const row of grid.board) {
            for (const tile of row) {
                if (tile.tile !== TileTypes.WALL) {
                    validTiles++;
                }
            }
        }
        return validTiles;
    }

    private findTotalDoors(grid: Grid): number {
        let nDoors = 0;

        for (const row of grid.board) {
            for (const tile of row) {
                if (tile.tile === TileTypes.DOOR || tile.tile === TileTypes.OPENED_DOOR) {
                    nDoors++;
                }
            }
        }
        return nDoors;
    }
}
