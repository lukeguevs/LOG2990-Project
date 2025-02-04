const MAPSIZE1 = 10;
const MAPSIZE2 = 15;
const MAPSIZE3 = 20;
import { TileType } from '@common/enum';
import { BoardCell } from '@common/interfaces';

export class GridGame {
    grid: BoardCell[][];
    gameMode: string;
    size: number;

    constructor(mapSize: number, gameMode: string);

    // eslint-disable-next-line @typescript-eslint/unified-signatures
    constructor(grid: BoardCell[][], gameMode: string);

    constructor(mapSizeOrGrid: number | BoardCell[][], gameMode: string) {
        if (typeof mapSizeOrGrid === 'number') {
            if (![MAPSIZE1, MAPSIZE2, MAPSIZE3].includes(mapSizeOrGrid)) {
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

    private initializeGrid(): BoardCell[][] {
        return Array.from({ length: this.size }, () =>
            Array.from({ length: this.size }, () => ({
                tile: TileType.BASE,
                item: '',
            })),
        );
    }
}
