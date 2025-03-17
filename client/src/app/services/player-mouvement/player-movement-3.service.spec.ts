import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { GAME_DATA } from '@common/constants.spec';
import { Grid, Player, QueueItem } from '@common/interfaces';
import { Position } from '@common/types';
import { BehaviorSubject } from 'rxjs';
import { PlayerMovementService } from './player-movement.service';

describe('PlayerMovementService - findPaths', () => {
    let service: PlayerMovementService;
    let gridSubject: BehaviorSubject<Grid | undefined>;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(PlayerMovementService);
        gridSubject = new BehaviorSubject<Grid | undefined>(GAME_DATA as Grid);
    });

    it('should initialize queue, costs, visited, reachableTiles, and allPaths correctly', fakeAsync(() => {
        const player: Player = { position: { x: 2, y: 3 }, stats: { speed: 5 } } as Player;

        const costs = new Map<string, number>();
        const visited = new Set<string>();
        const reachableTiles: Position[] = [];

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        spyOn<any>(service, 'initializeQueue').and.callFake((q: QueueItem[], p: Player) => {
            if (p.position) {
                q.push({ position: p.position, cost: 0, path: { positions: [], cost: 0, turns: 0 }, turns: 0, lastDirection: '' });
            }
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        spyOn<any>(service, 'processNeighbors').and.callFake(() => {
            reachableTiles.push({ x: 3, y: 3 });
            costs.set('3,3', 1);
            visited.add('3,3');
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        spyOn<any>(service, 'getNextTile').and.callFake((queue: QueueItem[]) => {
            return queue.pop();
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        spyOn<any>(service, 'isTileVisited').and.callFake((allVisited: Set<string>, position: Position) => {
            return allVisited.has(`${position.x},${position.y}`);
        });

        gridSubject.next(GAME_DATA as Grid);
        flush();

        const result = service['findPaths'](gridSubject, player);

        expect(result.reachableTiles.length).toBeGreaterThan(0);
        expect(costs.size).toBeGreaterThan(0);
        expect(visited.size).toBeGreaterThan(0);

        expect(service['processNeighbors']).toHaveBeenCalled();
        expect(service['getNextTile']).toHaveBeenCalled();
    }));

    it('should handle an empty queue gracefully', () => {
        const player: Player = { position: { x: 2, y: 3 }, stats: { speed: 5 } } as Player;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        spyOn<any>(service, 'initializeQueue').and.callFake((queue: QueueItem[]) => {
            queue.length = 0;
        });

        const result = service['findPaths'](gridSubject, player);
        expect(result.reachableTiles.length).toBe(0);
    });

    it('should continue when getNextTile returns undefined', () => {
        const player: Player = { position: { x: 2, y: 3 }, stats: { speed: 5 } } as Player;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        spyOn<any>(service, 'getNextTile').and.returnValue(undefined);

        const result = service['findPaths'](gridSubject, player);

        expect(result.reachableTiles.length).toBe(0);
    });
});
