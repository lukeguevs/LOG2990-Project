import { TestBed } from '@angular/core/testing';
import { TileTypes } from '@common/enums';
import { Grid, Player } from '@common/interfaces';
import { Position } from '@common/types';
import { PlayerMovementService } from './player-movement.service';

describe('PlayerMovementService', () => {
    let service: PlayerMovementService;
    let mockGrid: Grid;
    let mockPlayer: Player;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(PlayerMovementService);

        mockGrid = {
            _id: 'test-grid',
            name: 'Test Grid',
            description: '',
            gameMode: '',
            isHidden: false,
            gridSize: 5,
            imagePayload: '',
            board: Array(5)
                .fill(null)
                .map(() => Array(5).fill({ tile: TileTypes.DEFAULT, player: null })),
            lastModified: '',
        };

        mockPlayer = {
            id: 'player1',
            position: { x: 2, y: 2 },
            stats: {
                life: 4,
                speed: 6,
                attack: 6,
                defense: 4,
            },
            avatar: '',
            isHost: true,
        };

        service.setGrid(mockGrid);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should update the grid correctly', () => {
        const newGrid: Grid = { ...mockGrid, name: 'Updated Grid' };
        service.setGrid(newGrid);
        expect(service.gridSubject$.getValue().name).toBe('Updated Grid');
    });

    it('should get reachable tiles', async () => {
        await service.getReachableTiles(mockPlayer);
        expect(service.reachableTiles.length).toBeGreaterThan(0);
    });

    it('should get the shortest path', () => {
        const path = service.getShortestPath(mockPlayer, { x: 4, y: 4 });
        expect(path.positions.length).toBeGreaterThan(0);
    });

    it('should move player to a new position', async () => {
        const newPosition: Position = { x: 3, y: 3 };
        await service.movePlayer(mockPlayer, newPosition);
        expect(service.gridSubject$.getValue().board[3][3].player).toBeTruthy();
        expect(service.gridSubject$.getValue().board[2][2].player).toBeFalsy();
    });

    it('should not allow movement to invalid positions', () => {
        mockGrid.board[3][3].tile = TileTypes.WALL;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const isValid = (service as any).isValidMove({ x: 3, y: 3 });
        expect(isValid).toBeFalse();
    });
});
