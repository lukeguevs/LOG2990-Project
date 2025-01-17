import { GridGame } from '@app/classes/grid';

describe('GridGame', () => {
    let gridGame: GridGame;

    it('should be created with valid size', () => {
        const validMapSize = 10;
        gridGame = new GridGame(validMapSize, 'Game Name', 'Single Player');
        expect(gridGame).toBeTruthy();
        expect(gridGame.size).toBe(validMapSize);
        expect(gridGame.grid.length).toBe(validMapSize);
        expect(gridGame.grid[0].length).toBe(validMapSize);
    });

    it('should throw an error for invalid grid size', () => {
        const invalidMapSize = 5;
        expect(() => new GridGame(invalidMapSize, 'Game Name', 'Single Player')).toThrowError('Grid size must be 10x10, 15x15, or 20x20.');
    });

    it('should be created with a predefined grid', () => {
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        const predefinedGrid = Array.from({ length: 10 }, () => Array(10).fill(''));
        gridGame = new GridGame(predefinedGrid, 'Game Name', 'Single Player');
        expect(gridGame).toBeTruthy();
        expect(gridGame.size).toBe(predefinedGrid.length);
        expect(gridGame.grid).toEqual(predefinedGrid);
    });

    it('should initialize the grid correctly', () => {
        const size = 15;
        gridGame = new GridGame(size, 'Game Name', 'Multiplayer');
        const initializedGrid = gridGame['initializeGrid'](); // Access private method for testing
        expect(initializedGrid.length).toBe(size);
        expect(initializedGrid[0].length).toBe(size);
        expect(initializedGrid.every((row) => row.length === size)).toBeTrue();
    });
});
