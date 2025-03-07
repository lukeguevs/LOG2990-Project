import { GridGame } from '@app/classes/grid/grid';
import { GameModes, GameSizes } from '@common/enums';

describe('GridGame', () => {
    let gridGame: GridGame;

    it('should be created with valid size', () => {
        const validMapSize = GameSizes.SMALL;
        gridGame = new GridGame(validMapSize, GameModes.CLASSIC);
        expect(gridGame).toBeTruthy();
        expect(gridGame.size).toBe(validMapSize);
        expect(gridGame.grid.length).toBe(validMapSize);
        expect(gridGame.grid[0].length).toBe(validMapSize);
    });

    it('should be created with a predefined grid', () => {
        const predefinedGrid = Array.from({ length: GameSizes.SMALL }, () => Array(GameSizes.SMALL).fill(''));
        gridGame = new GridGame(predefinedGrid, GameModes.CTF);
        expect(gridGame).toBeTruthy();
        expect(gridGame.size).toBe(predefinedGrid.length);
        expect(gridGame.grid).toEqual(predefinedGrid);
    });

    it('should initialize the grid correctly', () => {
        const SIZE = 15;
        gridGame = new GridGame(SIZE, GameModes.CTF);
        const initializedGrid = gridGame['initializeGrid']();
        expect(initializedGrid.length).toBe(SIZE);
        expect(initializedGrid[0].length).toBe(SIZE);
        expect(initializedGrid.every((row) => row.length === SIZE)).toBeTrue();
    });
});
