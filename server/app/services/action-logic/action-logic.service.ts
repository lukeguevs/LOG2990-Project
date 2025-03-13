import { TILE_COST } from '@common/constants';
import { Grid, Player } from '@common/interfaces';
import { Position } from '@common/types';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GameService {

    decreaseSpeed(player: Player, grid: Grid, position: Position) {
        const tile = grid.board[position.x][position.y];
        const tileCost = TILE_COST.get(tile.tile) ?? 0;
        if (player.stats?.speed) {
            player.stats.speed -= tileCost;
        }
    }
    
    async delay(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}
