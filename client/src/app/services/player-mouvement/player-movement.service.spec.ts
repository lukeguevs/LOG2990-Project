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
        const nextPosition = { x: 9, y: 9 };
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
