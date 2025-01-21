const mapSize1 = 10;
const mapSize2 = 15;
const mapSize3 = 20;

export  interface GridTile {
    tile: { name: string };
    item: { name: string };
}

export class GridGame {
    grid: GridTile[][];
    size: number;
    gameName: string;
    gameMode: string;

    constructor(mapSize: number, gameName: string, gameMode: string);

    // eslint-disable-next-line @typescript-eslint/unified-signatures
    constructor(grid: GridTile[][], gameName: string, gameMode: string);

    constructor(mapSizeOrGrid: number | GridTile[][], gameName: string, gameMode: string) {
        if (typeof mapSizeOrGrid === 'number') {
            if (![mapSize1, mapSize2, mapSize3].includes(mapSizeOrGrid)) {
                throw new Error('Grid size must be 10x10, 15x15, or 20x20.');
            }
            this.size = mapSizeOrGrid;
            this.grid = this.initializeGrid();
        } else {
            this.size = mapSizeOrGrid.length;
            this.grid = mapSizeOrGrid;
        }

        this.gameName = gameName;
        this.gameMode = gameMode;
    }

    private initializeGrid(): GridTile[][] {
        return Array.from({ length: this.size }, () =>
            Array.from({ length: this.size }, () => ({
                tile: { name: "TuileDeBase" },
                item: { name: "" },
            }))
        );
    }
}
