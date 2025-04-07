import { TILE_COST } from '@common/constants';
import { GAME_DATA, MOCK_BOARD, MOCK_PLAYERS, MOCK_ROOM } from '@common/constants.spec';
import { TileTypes } from '@common/enums';
import { Grid, Player } from '@common/interfaces';
import { Test, TestingModule } from '@nestjs/testing';
import { MovementService } from './movement-logic.service';
import { Position } from '@common/types';

describe('MovementService', () => {
    let service: MovementService;
    const grid = GAME_DATA as Grid;
    let player = MOCK_PLAYERS[0];
    const position = { x: 0, y: 0 };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [MovementService],
        }).compile();

        service = module.get<MovementService>(MovementService);
        player = MOCK_PLAYERS[0];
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
            expect(end - start).toBeGreaterThanOrEqual(99);
        });
    });

    describe('findPaths', () => {
        let grid: Grid;
        let player: Player;
        let target: Position;
    
        beforeEach(() => {
            grid = JSON.parse(JSON.stringify(MOCK_ROOM.map));
            player = { ...MOCK_PLAYERS[0], position: { x: 1, y: 1 }, stats: { speed: 10, life: 5, attack: 3, defense: 2 } };
            target = { x: 3, y: 3 };
        });
    
        it('should return empty reachable tiles if player position is undefined', () => {
            player.position = undefined;
            const result = service.findPaths(grid, player, target);
            expect(result).toEqual({ reachableTiles: [] });
        });
    
        it('should return reachableTiles even if target is unreachable', () => {
            grid.board[3][3].tile = TileTypes.WALL;
            const result = service.findPaths(grid, player, target);
            expect(result.reachableTiles.length).toBeGreaterThan(0);
        });
    
        it('should return reachableTiles and path when target is reachable', () => {
            const result = service.findPaths(grid, player, target);
            expect(result.reachableTiles.length).toBeGreaterThan(0);
            expect(result.path).toBeDefined();
            expect(result.path?.positions).toContainEqual(target);
        });
    
        it('should not return a path if speed is too low', () => {
            player.stats.speed = 0;
            const result = service.findPaths(grid, player, target);
            expect(result.path).toBeUndefined();
        });

        it('should only return reachableTiles when no target is passed', () => {
            const result = service.findPaths(grid, player);
            expect(result.reachableTiles.length).toBeGreaterThan(0);
            expect(result.path).toBeUndefined();
        });
    
        it('should return path cost within player speed', () => {
            const result = service.findPaths(grid, player, target);
            expect(result.path).toBeDefined();
            expect(result.path?.cost).toBeLessThanOrEqual(player.stats.speed);
        });
    
        it('should handle invalid positions gracefully', () => {
            player.position = { x: -1, y: -1 };
            const result = service.findPaths(grid, player, target);
            expect(result.reachableTiles).toEqual([]);
        });


        




    });
    

});
