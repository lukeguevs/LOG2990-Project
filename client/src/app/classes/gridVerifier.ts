import { GridGame } from './grid';
import { GridTile } from '@app/interfaces/gridTile';
import { GRID_SIZE_ITEMS, TileTypes, ItemTypes } from '@common/constants';

const FIFTY = 50;
const HUNDRED = 100;
export class GridVerifier {
    game: GridGame;

    static validateGameMapFromFrontend(game: GridGame): string {
        const { grid } = game;

        let errors = '';

        if (this.areTerrainsAccessible(game)) {
            errors += this.areTerrainsAccessible(game);
        }

        if (this.calculateTerrainPercentage(grid) < FIFTY) {
            errors += `Les tuiles de terrain occupent seulement ${this.calculateTerrainPercentage(grid)}% de la carte.
            \n DOIT ÊTRE >= 50%. \n`;
        }

        if (!this.correctNumberOfItemsPlaced(game)) {
            errors += 'Pas tous les items ont été placés. \n';
        }

        if (game.gameMode === 'CTF' && !this.isFlagPlaced(grid)) {
            errors += "Le drapeau n'a pas été placé.\n";
        }

        if (!this.validateItems(grid)) {
            errors += 'Les items ne peuvent pas être placés sur des tuiles de mur.\n';
        }

        if (!this.areDoorsValid(game)) {
            errors += 'Les portes DOIVENT avoir des murs collés SEULEMENT sur un axe. \n';
        }

        return errors;
    }

    private static isDoorValid(grid: GridTile[][], row: number, col: number): boolean {
        const terrain = [TileTypes.DEFAULT, TileTypes.ICE, TileTypes.WATER];

        const isValidRow = row >= 0 && row < grid.length;
        const isValidCol = col >= 0 && col < grid[0].length;

        if (!isValidRow || !isValidCol) return false;

        const horizontalValid =
            grid[row]?.[col - 1]?.tile?.name === TileTypes.WALL &&
            grid[row]?.[col + 1]?.tile?.name === TileTypes.WALL &&
            terrain.includes(grid[row - 1]?.[col]?.tile?.name as TileTypes) &&
            terrain.includes(grid[row + 1]?.[col]?.tile?.name as TileTypes);

        const verticalValid =
            grid[row - 1]?.[col]?.tile?.name === TileTypes.WALL &&
            grid[row + 1]?.[col]?.tile?.name === TileTypes.WALL &&
            terrain.includes(grid[row]?.[col - 1]?.tile?.name as TileTypes) &&
            terrain.includes(grid[row]?.[col + 1]?.tile?.name as TileTypes);

        return horizontalValid || verticalValid;
    }

    private static areDoorsValid(game: GridGame): boolean {
        const portes = [TileTypes.OPENED_DOOR, TileTypes.DOOR];

        for (let i = 0; i < game.size; i++) {
            for (let j = 0; j < game.size; j++) {
                if (portes.includes(game.grid[i][j].tile.name as TileTypes)) {
                    if (!this.isDoorValid(game.grid, i, j)) return false;
                }
            }
        }
        return true;
    }

    private static calculateTerrainPercentage(grid: GridTile[][]): number {
        const terrainTiles = [TileTypes.WATER, TileTypes.ICE, TileTypes.DEFAULT];
        const totalTiles = grid.length * grid[0].length;
        const totalTerrainTiles = grid.flat().filter((tile) => terrainTiles.includes(tile.tile.name as TileTypes)).length;
        return (totalTerrainTiles / totalTiles) * HUNDRED;
    }

    private static allStartingPointsPlaced(game: GridGame): boolean {
        const requiredStartingPoints = GRID_SIZE_ITEMS.get(game.size.toString());
        const actualStartingPoints = game.grid.flat().filter((tile) => tile.item?.name.includes(ItemTypes.STARTINGPOINT)).length;
        return actualStartingPoints === requiredStartingPoints;
    }

    private static areTerrainsAccessible(game: GridGame): string {
        let error = '';

        const rows = game.grid.length;
        const cols = game.grid[0].length;
        const validTerrains: Set<TileTypes> = new Set([TileTypes.WATER, TileTypes.ICE, TileTypes.DEFAULT, TileTypes.DOOR, TileTypes.OPENED_DOOR]);

        const dfs = (x: number, y: number, visitedTiles: Set<string>) => {
            visitedTiles.add(`${x},${y}`);
            const directions = [
                [0, 1],
                [1, 0],
                [0, -1],
                [-1, 0],
            ];

            for (const [dx, dy] of directions) {
                const newX = x + dx;
                const newY = y + dy;

                if (
                    newX >= 0 &&
                    newX < rows &&
                    newY >= 0 &&
                    newY < cols &&
                    validTerrains.has(game.grid[newX][newY]?.tile?.name as TileTypes) &&
                    !visited.has(`${newX},${newY}`)
                ) {
                    dfs(newX, newY, visited);
                }
            }
        };

        let startX = -1;
        let startY = -1;

        const terrainSet = new Set<string>();
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const itemName = game.grid[i][j]?.item?.name as TileTypes;
                const tileName = game.grid[i][j]?.tile?.name as TileTypes;
                if (itemName.includes(ItemTypes.STARTINGPOINT)) {
                    startX = i;
                    startY = j;
                }
                if (validTerrains.has(tileName)) {
                    terrainSet.add(`${i},${j}`);
                }
            }
        }

        if (!this.allStartingPointsPlaced(game)) {
            error += 'Pas tous les points de départ ont été placés.\n';
        }

        if (terrainSet.size === 0) {
            error += 'Pas toutes les tuiles sont accessibles.\n';
        }

        const visited = new Set<string>();
        dfs(startX, startY, visited);

        for (const tile of terrainSet) {
            if (!visited.has(tile) && this.allStartingPointsPlaced(game)) {
                error += 'Pas toutes les tuiles sont accessibles.\n';
                return error;
            }
        }
        return error;
    }

    private static correctNumberOfItemsPlaced(game: GridGame): boolean {
        const requiredItems = GRID_SIZE_ITEMS.get(game.size.toString());
        const actualItems = game.grid
            .flat()
            .filter((tile) => tile.item.name && !tile.item?.name.includes(ItemTypes.STARTINGPOINT) && !tile.item?.name.includes(ItemTypes.FLAG)).length;
        return actualItems === requiredItems;
    }

    private static isFlagPlaced(grid: GridTile[][]): boolean {
        return grid.flat().some((tile) => tile.item?.name.includes(ItemTypes.FLAG));
    }

    private static validateItems(board: GridTile[][]): boolean {
        for (const row of board) {
            for (const cell of row) {
                if (cell.tile.name === TileTypes.WALL && cell.item.name) {
                    return false;
                }
            }
        }
        return true;
    }
}
