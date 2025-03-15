import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { PlayerMovementService } from './player-movement.service';
import { Grid, Player } from '@common/interfaces';
import { TileTypes } from '@common/enums';
import { mockPlayers } from '@common/constants.spec';

describe('PlayerMovementService', () => {
    let service: PlayerMovementService;
    let gridSubject: BehaviorSubject<Grid | undefined>;
    const player: Player = mockPlayers[0];

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(PlayerMovementService);

        gridSubject = new BehaviorSubject<Grid | undefined>({
            _id: '',
            description: '',
            gameMode: '',
            imagePayload: '',
            isHidden: false,
            lastModified: '',
            name: '',
            gridSize: 5,
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            board: Array(10)
                .fill(null)
                // eslint-disable-next-line @typescript-eslint/no-magic-numbers
                .map(() => Array(10).fill({ tile: TileTypes.DEFAULT })),
        });
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should get reachable tiles', async () => {
        await service.getReachableTiles(gridSubject, player);
        expect(service.reachableTiles.length).toBeGreaterThan(0);
    });

    it('should get the shortest path', () => {
        const target = { x: 2, y: 2 };
        const path = service.getShortestPath(gridSubject, player, target);
        expect(path.positions.length).toBeGreaterThan(0);
    });

    it('should move the player', async () => {
        player.position = { x: 2, y: 2 };
        const nextPosition = { x: 3, y: 2 };
        await service.movePlayer(gridSubject, player, nextPosition);

        const updatedGrid = gridSubject.getValue();
        expect(updatedGrid?.board[nextPosition.x][nextPosition.y].player).toEqual(
            jasmine.objectContaining({
                id: player.id,
                position: nextPosition,
            }),
        );
    });

    it('should validate a move', () => {
        const position = { x: 1, y: 1 };
        const isValid = service.isValidMove(gridSubject, position);
        expect(isValid).toBeTrue();
    });

    it('should invalidate a move outside the grid', () => {
        const position = { x: -1, y: -1 };
        const isValid = service.isValidMove(gridSubject, position);
        expect(isValid).toBeFalse();
    });

    it('should set and get reachableTiles', () => {
        const positions = [
            { x: 1, y: 1 },
            { x: 2, y: 2 },
        ];
        service.reachableTiles = positions;
        expect(service.reachableTiles).toEqual(positions);
    });

    it('should set and get highlightedPath', () => {
        const path = {
            positions: [
                { x: 1, y: 1 },
                { x: 2, y: 2 },
            ],
            cost: 5,
            turns: 2,
        };
        service.highlightedPath = path;
        expect(service.highlightedPath).toEqual(path);
    });

    describe('Undefined grid branches', () => {
        beforeEach(() => {
            gridSubject = new BehaviorSubject<Grid | undefined>(undefined);
        });

        it('should return empty reachable tiles when grid is undefined', async () => {
            await service.getReachableTiles(gridSubject, player);
            expect(service.reachableTiles).toEqual([]);
        });

        it('should return empty path when getting shortest path with undefined grid', () => {
            const target = { x: 2, y: 2 };
            const path = service.getShortestPath(gridSubject, player, target);
            expect(path).toEqual({ positions: [], cost: 0, turns: 0 });
        });

        it('should not move the player when grid is undefined', async () => {
            const initialPosition = { x: 2, y: 2 };
            player.position = initialPosition;
            const nextPosition = { x: 3, y: 3 };
            await service.movePlayer(gridSubject, player, nextPosition);
            expect(player.position).toEqual(initialPosition);
            expect(gridSubject.getValue()).toBeUndefined();
        });

        it('should invalidate any move when grid is undefined', () => {
            const position = { x: 1, y: 1 };
            const isValid = service.isValidMove(gridSubject, position);
            expect(isValid).toBeFalse();
        });
    });

    describe('Early returns and If statements', async () => {
        it('should return if playerPosition is undefined', () => {
            player.position = undefined;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const updateSpy = spyOn(service as any, 'updateGridCell');
            service.movePlayer(gridSubject, player, { x: 1, y: 2 });
            expect(updateSpy).not.toHaveBeenCalled();
        });
        it('should set _highlightedPath.positions to [lastTile] when lastTile exists', async () => {
            const lastTile = { x: 3, y: 3 };
            service['_highlightedPath'] = { positions: [{ x: 1, y: 1 }, { x: 2, y: 2 }, lastTile], cost: 1, turns: 1 };

            await service.movePlayer(gridSubject, { ...player, position: { x: 2, y: 2 } }, { x: 4, y: 4 });

            expect(service['_highlightedPath'].positions).toEqual([lastTile]);
        });
        it('should return early if player is not valid', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            spyOn(service as any, 'isPlayerValid').and.returnValue(false);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            spyOn(service as any, 'initializeQueue');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const result = (service as any).findPaths(gridSubject, player);

            expect(result).toEqual({ reachableTiles: [] });
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect((service as any).isPlayerValid).toHaveBeenCalledWith(player);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect((service as any).initializeQueue).not.toHaveBeenCalled();
        });
    });
});
