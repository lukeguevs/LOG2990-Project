import { GridGame } from "./grid"


const GridSizeItems = new Map<string, number>([
    ['10', 2],
    ['15', 4],
    ['20', 6]
]);

export class GridVerfier{
    game: GridGame;


    private static isDoorValid(grid: any[][], row: number, col: number): boolean {
        const wall = 'Mur';
        const terrain = ['TuileDeBase', 'Glace', 'Eau'];

        const isValidRow = row >= 0 && row < grid.length;
        const isValidCol = col >= 0 && col < grid[0].length;

        if (!isValidRow || !isValidCol) {
            return false;
        }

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

     private static calculateTerrainPercentage(grid: any[][]): number {
        const terrain = ['TuileDeBase', 'Glace', 'Eau', 'PorteOuverte', 'Porte'];
        const totalTiles = grid.length * grid[0].length;
        const terrainTiles = grid.flat().filter((tile) => terrain.includes(tile.tile.name)).length;
        return (terrainTiles / totalTiles) * 100;
    }

     private static allStartingPointsPlaced(game: GridGame): boolean {
        const requiredStartingPoints = GridSizeItems[game.size.toString() as keyof typeof GridSizeItems];
        const actualStartingPoints = game.grid.flat().filter((tile) => tile.item?.name === 'StartingPoint').length;
        return actualStartingPoints === requiredStartingPoints;
    }

     private static areTerrainsAccessible(grid: any[][]): boolean {
        const rows = grid.length;
        const cols = grid[0].length;
        const validTerrains = new Set(['Eau', 'Glace', 'TuileDeBase', 'Porte']);
        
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
                    validTerrains.has(grid[newX][newY]?.tile?.name) &&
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
                const itemName = grid[i][j]?.item?.name;
                const tileName = grid[i][j]?.tile?.name;
                if (itemName === 'StartingPoint') {
                    startX = i;
                    startY = j;
                }
                if (validTerrains.has(tileName)) {
                    terrainSet.add(`${i},${j}`);
                }
            }
        }
    
        if (startX === -1 || startY === -1) {
            return false;
        }
    
        if (terrainSet.size === 0) {
            return false;
        }
        const visited = new Set<string>();
        dfs(startX, startY, visited);
    
        for (const tile of terrainSet) {
            if (!visited.has(tile)) {
                console.log("hello");
                return false; 
            }
        }
    
        return true;
    }

     private static correctNumberOfItemsPlaced(game: GridGame): boolean {
        const requiredItems = GridSizeItems[game.size.toString() as keyof typeof GridSizeItems];
        const actualItems = game.grid.flat().filter((tile) => tile.item && tile.item?.name !== 'StartingPoint' 
        && tile.item?.name !== 'Flag').length;
        return actualItems === requiredItems;
    }
    
     private static isFlagPlaced(grid: any[][]): boolean {
        return grid.flat().some((tile) => tile.item?.name === 'Flag');
    }

     private static validateItems(board: any[][]): boolean {
        for (let rowIndex = 0; rowIndex < board.length; rowIndex++) {
            for (let colIndex = 0; colIndex < board[rowIndex].length; colIndex++) {
                const cell = board[rowIndex][colIndex];
                if (cell.tile.name === "Mur" && cell.item) {
                    return false;
                }
            }
        }
        return true;
    }


    static validateGameMapFromFrontend(game: GridGame): string {
        const { grid, size } = game;
        const rows = size;
        const cols = size;
        

        let errors: string = '';

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const tile = grid[row]?.[col]?.tile;
                if (tile?.name === 'Porte' || tile?.name === 'PorteOuverte') {
                    const isValidDoor = this.isDoorValid(grid, row, col);
                    if (!isValidDoor) {
                        errors += `Invalid door placement at row ${row + 1}, col ${col + 1}. \n`;
                    }
                }
            }
        }

        if (!this.areTerrainsAccessible(grid)) {
            errors += 'Some tiles are inaccessible. \n';
        }

        const terrainPercentage = this.calculateTerrainPercentage(grid);
        if (terrainPercentage <= 50) {
            errors += `Terrain tiles occupy only ${terrainPercentage}% of the map. \n`;
        }

        if (!this.allStartingPointsPlaced(game)) {
            errors += 'Not all starting points have been placed. \n';
        }

        if (!this.correctNumberOfItemsPlaced(game)) {
            errors += 'Incorrect number of items placed for map size. \n';
        }

        if (game.gameMode === 'CTF' && !this.isFlagPlaced(grid)) {
            errors += 'Flag not placed for Capture The Flag mode.\n';
        }

        if (!this.validateItems(grid)) {
            errors += 'Items cannot be placed on wall tiles \n';
        }

        return errors;
    }







}