import { GridGame } from '@app/classes/grid/grid';
import { GameModes, GameSizes } from '@common/enums';

describe('GridGame', () => {
    let gridGame: GridGame;

    it('should be created with valid size', () => {
        const validMapSize = GameSizes.Small;
        gridGame = new GridGame(validMapSize, GameModes.Classic);
        expect(gridGame).toBeTruthy();
        expect(gridGame.size).toBe(validMapSize);
        expect(gridGame.grid.length).toBe(validMapSize);
        expect(gridGame.grid[0].length).toBe(validMapSize);
    });

    it('should be created with a predefined grid', () => {
        const predefinedGrid = Array.from({ length: GameSizes.Small }, () => Array(GameSizes.Small).fill(''));
        gridGame = new GridGame(predefinedGrid, GameModes.CTF);
        expect(gridGame).toBeTruthy();
        expect(gridGame.size).toBe(predefinedGrid.length);
        expect(gridGame.grid).toEqual(predefinedGrid);
    });

    it('should initialize the grid correctly', () => {
        gridGame = new GridGame(GameSizes.Medium, GameModes.CTF);
        const initializedGrid = gridGame['initializeGrid']();
        expect(initializedGrid.length).toBe(GameSizes.Medium);
        expect(initializedGrid[0].length).toBe(GameSizes.Medium);
        expect(initializedGrid.every((row) => row.length === GameSizes.Medium)).toBeTrue();
    });
});
