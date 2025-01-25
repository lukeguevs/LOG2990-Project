import { GridGame } from './grid';
import { GridTile } from '@app/interfaces/gridTile';

const GridSizeItems = new Map<string, number>([
    ['10', 2],
    ['15', 4],
    ['20', 6],
]);

export class GridVerfier {
    game: GridGame;

    private static isDoorValid(grid: GridTile[][], row: number, col: number): boolean {
        const wall = 'Mur';
        const terrain = ['TuileDeBase', 'Glace', 'Eau'];
        
        const isValidRow = row >= 0 && row < grid.length; 
        const isValidCol = col >= 0 && col < grid[0].length;
        
        if (!isValidRow || !isValidCol) 
            return false;
        
        
        const horizontalValid =
        grid[row]?.[col - 1]?.tile?.name === wall &&
        grid[row]?.[col + 1]?.tile?.name === wall &&
        terrain.includes(grid[row - 1]?.[col]?.tile?.name) &&
        terrain.includes(grid[row + 1]?.[col]?.tile?.name);

        const verticalValid =
        grid[row - 1]?.[col]?.tile?.name === wall &&
        grid[row + 1]?.[col]?.tile?.name === wall &&
        terrain.includes(grid[row]?.[col - 1]?.tile?.name) &&
        terrain.includes(grid[row]?.[col + 1]?.tile?.name);
        
        return horizontalValid || verticalValid;
    }
    
    private static areDoorsValid(game: GridGame) : boolean {
        const portes = ['PorteOuverte', 'Porte'];

        for (let i = 0; i < game.size - 1; i++) {
            for (let j = 0; j < game.size - 1; j++){
                if (portes.includes(game.grid[i][j].tile.name)) {
                    if (!this.isDoorValid(game.grid, i, j)) return false;
                }
            }
        }
        return true;
    }

    private static calculateTerrainPercentage(grid: any[][]): number {
        const specialTiles = ['Glace', 'Eau', 'PorteOuverte', 'Porte'];
        const totalTiles = grid.length * grid[0].length;
        const totalSpecialTiles = grid.flat().filter((tile) => specialTiles.includes(tile.tile.name)).length;
        return 100 - ((totalSpecialTiles / totalTiles) * 100);
    }

    private static allStartingPointsPlaced(game: GridGame): boolean {
        const requiredStartingPoints = GridSizeItems.get(game.size.toString());
        const actualStartingPoints = game.grid.flat().filter((tile) => tile.item?.name.includes('StartingPoint')).length;
        return actualStartingPoints === requiredStartingPoints;
    }

    private static areTerrainsAccessible(game: GridGame): string {

        if (!this.allStartingPointsPlaced(game)) {
            return "Pas tous les points de départs ont été placés.\n";
        }
        const rows = game.grid.length;
        const cols = game.grid[0].length;
        const validTerrains = new Set(['Eau', 'Glace', 'TuileDeBase', 'Porte', 'PorteOuverte']);
        
        const dfs = (x: number, y: number, visited: Set<string>) => {
            visited.add(`${x},${y}`);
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
                    validTerrains.has(game.grid[newX][newY]?.tile?.name) &&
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
                const itemName = game.grid[i][j]?.item?.name;
                const tileName = game.grid[i][j]?.tile?.name;
                if (itemName.includes('StartingPoint')) {
                    startX = i;
                    startY = j;
                }
                if (validTerrains.has(tileName)) {
                    terrainSet.add(`${i},${j}`);
                }
            }
        }
    
        if (startX === -1 || startY === -1) {
            return "Pas toutes les tuiles sont accessibles.\n";
        }
    
        if (terrainSet.size === 0) {
            return "Pas toutes les tuiles sont accessibles.\n";
        }
        
        const visited = new Set<string>();
        dfs(startX, startY, visited);
    
        for (const tile of terrainSet) {
            if (!visited.has(tile)) {
                return "Pas toutes les tuiles sont accessibles.\n"; 
            }
        }
    
        return '';
    }


    private static correctNumberOfItemsPlaced(game: GridGame): boolean {
        const requiredItems = GridSizeItems.get(game.size.toString());
        const actualItems = game.grid.flat().filter((tile) => tile.item.name && !tile.item?.name.includes('StartingPoint') && !tile.item?.name.includes('flag')).length;
        return actualItems === requiredItems;
    }

    private static isFlagPlaced(grid: any[][]): boolean {
        return grid.flat().some((tile) => tile.item?.name.includes('flag'));
    }
    private static validateItems(board: any[][]): boolean {
        for (let rowIndex = 0; rowIndex < board.length; rowIndex++) {
            for (let colIndex = 0; colIndex < board[rowIndex].length; colIndex++) {
                const cell = board[rowIndex][colIndex];
                if (cell.tile.name === 'Mur' && cell.item.name) {
                    return false;
                }
            }
        }
        return true;
    }

    static validateGameMapFromFrontend(game: GridGame): string {
        const { grid } = game;

        let errors = '';

        if (this.areTerrainsAccessible(game)) {
            errors += this.areTerrainsAccessible(game);
        }

        if (this.calculateTerrainPercentage(grid) < 50) {
            errors += `Les tuiles de terres occupent seulement ${this.calculateTerrainPercentage(grid)}% du terrain.\n DOIT ÊTRE >= 50%. \n`;
        }

        if (!this.correctNumberOfItemsPlaced(game)) {
            errors += "Pas tous les items ont été placés. \n";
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

}
