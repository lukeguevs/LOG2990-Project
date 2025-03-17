import { TestBed } from '@angular/core/testing';
import { TILE_COST } from '@common/constants';
import { GAME_DATA, MOCK_PLAYERS } from '@common/constants.spec';
import { Directions, TileTypes } from '@common/enums';
import { Grid, Neighbor, Player, QueueItem } from '@common/interfaces';
import { BehaviorSubject } from 'rxjs';
import { PlayerMovementService } from './player-movement.service';

describe('PlayerMovementService', () => {
    let service: PlayerMovementService;
    let gridSubject: BehaviorSubject<Grid | undefined>;
    let player: Player = MOCK_PLAYERS[0];

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(PlayerMovementService);

        gridSubject = new BehaviorSubject<Grid | undefined>(GAME_DATA as Grid);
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
            player = MOCK_PLAYERS[0];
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

        it('should remove the nextPosition from _highlightedPath.positions when nextPosition exists', async () => {
            const nextPosition = { x: 1, y: 0 };
            service['_highlightedPath'] = { positions: [nextPosition, { x: 2, y: 0 }, { x: 3, y: 0 }], cost: 2, turns: 0 };

            await service.movePlayer(gridSubject, { ...player, position: nextPosition }, nextPosition);

            expect(service['_highlightedPath'].positions).toEqual([
                { x: 2, y: 0 },
                { x: 3, y: 0 },
            ]);
        });

        it('should return early when player has no position', () => {
            const queue: QueueItem[] = [];
            const playerWithNoPosition: Player = {
                ...MOCK_PLAYERS[0],
                position: undefined,
            };
            service['initializeQueue'](queue, playerWithNoPosition);
            expect(queue.length).toBe(0);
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
    it('should return empty reachableTiles when the player is invalid', () => {
        player.position = undefined;

        const result = service['findPaths'](gridSubject, player);
        expect(result).toEqual({ reachableTiles: [] });
    });
});
