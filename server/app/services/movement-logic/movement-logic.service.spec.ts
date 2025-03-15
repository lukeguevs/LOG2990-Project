import { Test, TestingModule } from '@nestjs/testing';
import { MovementService } from './movement-logic.service';
import { TILE_COST } from '@common/constants';
import { Grid } from '@common/interfaces';
import { TileTypes } from '@common/enums';
import { GAME_DATA, mockPlayers } from '@common/constants.spec';
import { Logger } from '@nestjs/common';

describe('MovementService', () => {
    let service: MovementService;
    const grid = GAME_DATA as Grid;
    let player = mockPlayers[0];
    const position = { x: 0, y: 0 };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [MovementService],
        }).compile();

        service = module.get<MovementService>(MovementService);
        player = mockPlayers[0];
    });

    describe('decreaseSpeed', () => {
        it('should decrease player speed based on tile cost', () => {
            service.decreaseSpeed(player, grid, position);

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(player.stats?.speed).toBe(10 - (TILE_COST.get(TileTypes.DEFAULT) ?? 0));
        });

        it('should not decrease speed if player has no stats', () => {
            player.stats = undefined;
            service.decreaseSpeed(player, grid, position);

            expect(player.stats).toBeUndefined();
        });
    });

    it('should handle unknown tile types', () => {
        player = { ...player, stats: { speed: 10, life: 1, attack: 1, defense: 1 } };
        grid.board[0][0].tile = 'abc' as TileTypes;
        service.decreaseSpeed(player, grid, position);

        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        expect(player.stats?.speed).toBe(10);
    });

    describe('delay', () => {
        it('should delay for the specified time', async () => {
            const start = Date.now();
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            await service.delay(100);
            const end = Date.now();
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(end - start).toBeGreaterThanOrEqual(100);
        });
    });
});
