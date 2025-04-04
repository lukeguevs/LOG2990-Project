import { TestBed } from '@angular/core/testing';
import { GAME_DATA } from '@common/constants.spec';
import { TileTypes } from '@common/enums';
import { Grid, Player, QueueItem } from '@common/interfaces';
import { Position } from '@common/types';
import { BehaviorSubject } from 'rxjs';
import { PlayerMovementService } from './player-movement.service';

fdescribe('PlayerMovementService', () => {
    let service: PlayerMovementService;
    let gridSubject: BehaviorSubject<Grid | undefined>;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(PlayerMovementService);
        gridSubject = new BehaviorSubject<Grid | undefined>(GAME_DATA as Grid);
    });

    describe('findPaths', () => {
        it('should handle an empty queue gracefully', () => {
            const player: Player = { position: { x: 2, y: 3 }, stats: { speed: 5 } } as Player;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            spyOn<any>(service, 'initializeQueue').and.callFake((queue: QueueItem[]) => {
                queue.length = 0;
            });

            const result = service['findPaths'](gridSubject, player);
            expect(result.reachableTiles.length).toBe(0);
        });

        it('should return empty reachableTiles when player is invalid and not adjacent to ICE', () => {
            const defaultTile = { tile: TileTypes.DEFAULT };
            const mockGrid: Grid = {
                gridSize: 3,
                board: [
                    [defaultTile, defaultTile, defaultTile],
                    [defaultTile, defaultTile, defaultTile],
                    [defaultTile, defaultTile, defaultTile],
                ],
            } as Grid;
            gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);

            const player: Player = { position: { x: 1, y: 1 }, stats: { speed: 5 } } as Player;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            spyOn<any>(service, 'isPlayerValid').and.returnValue(false);
            spyOn(service, 'getIsIceAdjacent').and.returnValue(false);

            const result = service['findPaths'](gridSubject, player);
            expect(result.reachableTiles).toEqual([]);
        });

        it('should continue pathfinding when player is invalid but adjacent to ICE', () => {
            const defaultTile = { tile: TileTypes.DEFAULT };
            const iceTile = { tile: TileTypes.ICE };
            const mockGrid: Grid = {
                gridSize: 3,
                board: [
                    [iceTile, defaultTile, defaultTile],
                    [defaultTile, defaultTile, defaultTile],
                    [defaultTile, defaultTile, defaultTile],
                ],
            } as Grid;
            gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);

            const player: Player = { position: { x: 0, y: 1 }, stats: { speed: 5 } } as Player;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            spyOn<any>(service, 'isPlayerValid').and.returnValue(false);
            spyOn(service, 'getIsIceAdjacent').and.returnValue(true);

            const result = service['findPaths'](gridSubject, player);
            expect(result.reachableTiles).not.toEqual([]);
        });
    });

    describe('getIsIceAdjacent', () => {
        it('should return false when grid is undefined', () => {
            gridSubject = new BehaviorSubject<Grid | undefined>(undefined);
            const position: Position = { x: 1, y: 1 };
            expect(service.getIsIceAdjacent(gridSubject, position)).toBeFalse();
        });

        it('should return false when position is invalid', () => {
            const mockGrid = { ...GAME_DATA } as Grid;
            gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect(service.getIsIceAdjacent(gridSubject, null as any)).toBeFalse();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect(service.getIsIceAdjacent(gridSubject, undefined as any)).toBeFalse();
        });

        it('should return true when north tile is ICE', () => {
            const mockGrid = { ...GAME_DATA } as Grid;
            mockGrid.board[0][1].tile = TileTypes.ICE;
            gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
            const position: Position = { x: 1, y: 1 };
            expect(service.getIsIceAdjacent(gridSubject, position)).toBeTrue();
        });

        it('should return true when south tile is ICE', () => {
            const mockGrid = { ...GAME_DATA } as Grid;
            mockGrid.board[2][1].tile = TileTypes.ICE;
            gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
            const position: Position = { x: 1, y: 1 };
            expect(service.getIsIceAdjacent(gridSubject, position)).toBeTrue();
        });

        it('should return true when west tile is ICE', () => {
            const mockGrid = { ...GAME_DATA } as Grid;
            mockGrid.board[1][0].tile = TileTypes.ICE;
            gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
            const position: Position = { x: 1, y: 1 };
            expect(service.getIsIceAdjacent(gridSubject, position)).toBeTrue();
        });

        it('should return true when east tile is ICE', () => {
            const mockGrid = { ...GAME_DATA } as Grid;
            mockGrid.board[1][2].tile = TileTypes.ICE;
            gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
            const position: Position = { x: 1, y: 1 };
            expect(service.getIsIceAdjacent(gridSubject, position)).toBeTrue();
        });

        it('should handle edge positions correctly', () => {
            const mockGrid = { ...GAME_DATA } as Grid;
            mockGrid.board[0][1].tile = TileTypes.ICE;
            gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
            const edgePosition: Position = { x: 0, y: 1 };
            expect(service.getIsIceAdjacent(gridSubject, edgePosition)).toBeFalse();

            mockGrid.board[1][0].tile = TileTypes.ICE;
            gridSubject.next(mockGrid);
            expect(service.getIsIceAdjacent(gridSubject, { x: 1, y: 0 })).toBeFalse();
        });
    });
});
