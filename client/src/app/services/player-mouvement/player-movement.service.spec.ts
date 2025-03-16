import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { PlayerMovementService } from './player-movement.service';
import { Grid, Neighbor, Path, Player, QueueItem } from '@common/interfaces';
import { Directions, TileTypes } from '@common/enums';
import { mockPlayers } from '@common/constants.spec';
import { TILE_COST } from '@common/constants';
import { Position } from '@common/types';

describe('PlayerMovementService', () => {
    let service: PlayerMovementService;
    let gridSubject: BehaviorSubject<Grid | undefined>;
    let player: Player = mockPlayers[0];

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

    describe('main methods', () => {
        it('should get reachable tiles', async () => {
            await service.getReachableTiles(gridSubject, player);
            expect(service.reachableTiles.length).toBeDefined();
        });

        it('should get the shortest path', () => {
            const target = { x: 2, y: 2 };
            const path = service.getShortestPath(gridSubject, player, target);
            expect(path.positions.length).toBeDefined();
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
    });

    describe('Undefined grid branches', () => {
        beforeEach(() => {
            player = mockPlayers[0];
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

    describe('Early returns and If statements', () => {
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

        it('should return early when player has no position', () => {
            const queue: QueueItem[] = [];
            const playerWithNoPosition: Player = {
                ...mockPlayers[0],
                position: undefined,
            };
            service['initializeQueue'](queue, playerWithNoPosition);
            expect(queue.length).toBe(0);
        });
    });

    describe('shouldAddToQueue', () => {
        let costs: Map<string, number>;
        const costKey = '1,1';

        beforeEach(() => {
            costs = new Map<string, number>();
        });

        it('should return true when costs map does not have the costKey', () => {
            const newCost = 5;
            const result = service['shouldAddToQueue'](costs, costKey, newCost);
            expect(result).toBeTrue();
        });

        it('should return true when newCost is less than the existing cost', () => {
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            costs.set(costKey, 10);
            const newCost = 5;
            const result = service['shouldAddToQueue'](costs, costKey, newCost);
            expect(result).toBeTrue();
        });

        it('should return false when newCost is greater than or equal to the existing cost', () => {
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            costs.set(costKey, 5);
            const newCost = 10;
            const result = service['shouldAddToQueue'](costs, costKey, newCost);
            expect(result).toBeFalse();
        });
    });

    describe('getNeighborTileCost', () => {
        it('should return the correct cost when the tile type exists in TILE_COST', () => {
            const grid = gridSubject.getValue();
            if (grid) {
                const tileType = TileTypes.WALL;
                const expectedCost = TILE_COST.get(tileType) ?? 0;

                grid.board[1][1] = { tile: tileType, item: { name: '', description: '' } };

                const neighbor: Neighbor = {
                    position: { x: 1, y: 1 },
                    direction: Directions.RIGHT,
                };

                const result = service['getNeighborTileCost'](grid, neighbor);
                expect(result).toBe(expectedCost);
            }
        });

        it('should return 0 when the tile type does not exist in TILE_COST', () => {
            const grid = gridSubject.getValue();
            if (grid) {
                const tileType = TileTypes.DOOR;
                grid.board[1][1] = { tile: tileType, item: { name: '', description: '' } };

                const neighbor: Neighbor = {
                    position: { x: 1, y: 1 },
                    direction: Directions.RIGHT,
                };

                const result = service['getNeighborTileCost'](grid, neighbor);
                expect(result).toBe(0);
            }
        });
    });

    describe('getNextTile', () => {
        it('should return undefined if the queue is empty', () => {
            const queue: QueueItem[] = [];
            const result = service['getNextTile'](queue);
            expect(result).toBeUndefined();
        });

        it('should return the QueueItem with the lowest cost', () => {
            const queue: QueueItem[] = [
                {
                    position: { x: 1, y: 1 },
                    cost: 5,
                    path: { positions: [{ x: 1, y: 1 }], cost: 5, turns: 1 },
                    turns: 1,
                    lastDirection: Directions.RIGHT,
                },
                {
                    position: { x: 2, y: 2 },
                    cost: 3,
                    path: { positions: [{ x: 2, y: 2 }], cost: 3, turns: 1 },
                    turns: 1,
                    lastDirection: Directions.LEFT,
                },
                {
                    position: { x: 3, y: 3 },
                    cost: 7,
                    path: { positions: [{ x: 3, y: 3 }], cost: 7, turns: 1 },
                    turns: 1,
                    lastDirection: Directions.UP,
                },
            ];

            const result = service['getNextTile'](queue);
            expect(result?.position).toEqual({ x: 2, y: 2 });
        });

        it('should prioritize the shortest path if costs are equal', () => {
            const queue: QueueItem[] = [
                {
                    position: { x: 1, y: 1 },
                    cost: 5,
                    path: {
                        positions: [
                            { x: 1, y: 1 },
                            { x: 2, y: 2 },
                        ],
                        cost: 5,
                        turns: 1,
                    },
                    turns: 1,
                    lastDirection: Directions.RIGHT,
                },
                {
                    position: { x: 2, y: 2 },
                    cost: 5,
                    path: { positions: [{ x: 2, y: 2 }], cost: 5, turns: 1 },
                    turns: 1,
                    lastDirection: Directions.LEFT,
                },
                {
                    position: { x: 3, y: 3 },
                    cost: 5,
                    path: {
                        positions: [
                            { x: 3, y: 3 },
                            { x: 4, y: 4 },
                        ],
                        cost: 5,
                        turns: 1,
                    },
                    turns: 1,
                    lastDirection: Directions.UP,
                },
            ];

            const result = service['getNextTile'](queue);
            expect(result?.position).toEqual({ x: 2, y: 2 });
        });

        it('should prioritize the fewest turns if costs and path lengths are equal', () => {
            const queue: QueueItem[] = [
                {
                    position: { x: 1, y: 1 },
                    cost: 5,
                    path: { positions: [{ x: 1, y: 1 }], cost: 5, turns: 2 },
                    turns: 2,
                    lastDirection: Directions.RIGHT,
                },
                {
                    position: { x: 2, y: 2 },
                    cost: 5,
                    path: { positions: [{ x: 2, y: 2 }], cost: 5, turns: 1 },
                    turns: 1,
                    lastDirection: Directions.LEFT,
                },
                {
                    position: { x: 3, y: 3 },
                    cost: 5,
                    path: { positions: [{ x: 3, y: 3 }], cost: 5, turns: 3 },
                    turns: 3,
                    lastDirection: Directions.UP,
                },
            ];

            const result = service['getNextTile'](queue);
            expect(result?.position).toEqual({ x: 2, y: 2 });
        });

        it('should remove the returned item from the queue', () => {
            const queue: QueueItem[] = [
                {
                    position: { x: 1, y: 1 },
                    cost: 5,
                    path: { positions: [{ x: 1, y: 1 }], cost: 5, turns: 1 },
                    turns: 1,
                    lastDirection: Directions.RIGHT,
                },
                {
                    position: { x: 2, y: 2 },
                    cost: 3,
                    path: { positions: [{ x: 2, y: 2 }], cost: 3, turns: 1 },
                    turns: 1,
                    lastDirection: Directions.LEFT,
                },
            ];

            const initialQueueLength = queue.length;
            const result = service['getNextTile'](queue);
            expect(result).toBeTruthy();
            expect(queue.length).toBe(initialQueueLength - 1);
        });
    });

    describe('getBestPath', () => {
        it('should return an object with only reachableTiles when allPaths is empty', () => {
            const allPaths: Path[] = [];
            const reachableTiles: Position[] = [
                { x: 1, y: 1 },
                { x: 2, y: 2 },
            ];

            const result = service['getBestPath'](allPaths, reachableTiles);
            expect(result).toEqual({ reachableTiles });
            expect(result.path).toBeUndefined();
        });

        it('should return the best path when allPaths is not empty', () => {
            const allPaths: Path[] = [
                {
                    positions: [{ x: 1, y: 1 }],
                    cost: 5,
                    turns: 1,
                },
                {
                    positions: [{ x: 2, y: 2 }],
                    cost: 3,
                    turns: 1,
                },
                {
                    positions: [{ x: 3, y: 3 }],
                    cost: 7,
                    turns: 1,
                },
            ];
            const reachableTiles: Position[] = [
                { x: 1, y: 1 },
                { x: 2, y: 2 },
                { x: 3, y: 3 },
            ];

            const result = service['getBestPath'](allPaths, reachableTiles);
            expect(result).toEqual({
                path: {
                    // eslint-disable-next-line max-lines
                    positions: [{ x: 2, y: 2 }],
                    cost: 3,
                    turns: 1,
                },
                reachableTiles,
            });
        });
    });
    it('should return empty reachableTiles when the player is invalid', () => {
        player.position = undefined;

        const result = service['findPaths'](gridSubject, player);
        expect(result).toEqual({ reachableTiles: [] });
    });
});
