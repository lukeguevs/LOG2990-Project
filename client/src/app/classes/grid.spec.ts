import { GridGame } from '@app/classes/grid';
import { GameSizes } from '@common/constants';

describe('GridGame', () => {
    let gridGame: GridGame;

    it('should be created with valid size', () => {
        const validMapSize = GameSizes.SMALL;
        gridGame = new GridGame(validMapSize, 'classique');
        expect(gridGame).toBeTruthy();
        expect(gridGame.size).toBe(validMapSize);
        expect(gridGame.grid.length).toBe(validMapSize);
        expect(gridGame.grid[0].length).toBe(validMapSize);
    });

    it('should throw an error for invalid grid size', () => {
        const invalidMapSize = 5;
        expect(() => new GridGame(invalidMapSize, 'classique')).toThrowError('Grid size must be 10x10, 15x15, or 20x20.');
    });

    it('should be created with a predefined grid', () => {
        const predefinedGrid = Array.from({ length: GameSizes.SMALL }, () => Array(10).fill(''));
        gridGame = new GridGame(predefinedGrid, 'CTF');
        expect(gridGame).toBeTruthy();
        expect(gridGame.size).toBe(predefinedGrid.length);
        expect(gridGame.grid).toEqual(predefinedGrid);
    });

    it('should initialize the grid correctly', () => {
        const size = 15;
        gridGame = new GridGame(size, 'CTF');
        const initializedGrid = gridGame['initializeGrid']();
        expect(initializedGrid.length).toBe(size);
        expect(initializedGrid[0].length).toBe(size);
        expect(initializedGrid.every((row) => row.length === size)).toBeTrue();
    });
});
