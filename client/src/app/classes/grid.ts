import { GridTile } from '@app/interfaces/gridTile';
import { GameSizes, TileTypes } from '@common/constants';

export class GridGame {
    grid: GridTile[][];
    gameMode: string;
    size: number;

    constructor(mapSize: number, gameMode: string);

    // eslint-disable-next-line @typescript-eslint/unified-signatures
    constructor(grid: GridTile[][], gameMode: string);

    constructor(mapSizeOrGrid: number | GridTile[][], gameMode: string) {
        if (typeof mapSizeOrGrid === 'number') {
            if (!Object.values(GameSizes).includes(mapSizeOrGrid)) {
                throw new Error('Grid size must be 10x10, 15x15, or 20x20.');
            }
            this.size = mapSizeOrGrid;
            this.grid = this.initializeGrid();
        } else {
            this.size = mapSizeOrGrid.length;
            this.grid = mapSizeOrGrid;
        }
        this.gameMode = gameMode;
    }

    private initializeGrid(): GridTile[][] {
        return Array.from({ length: this.size }, () =>
            Array.from({ length: this.size }, () => ({
                tile: { name: TileTypes.DEFAULT },
                item: { name: '', description: '' },
            })),
        );
    }
}
