import { GameModes, GameSizes, TileTypes } from '@common/constants';
import { BoardCell } from '@common/interfaces';

export class GridGame {
    grid: BoardCell[][];
    gameMode: GameModes;
    size: number;

    constructor(mapSizeOrGrid: GameSizes | BoardCell[][], gameMode: GameModes) {
        if (Object.values(GameSizes).includes(mapSizeOrGrid as GameSizes)) {
            this.size = mapSizeOrGrid as GameSizes;
            this.grid = this.initializeGrid();
        } else {
            this.size = (mapSizeOrGrid as BoardCell[][]).length;
            this.grid = mapSizeOrGrid as BoardCell[][];
        }
        this.gameMode = gameMode;
    }

    private initializeGrid(): BoardCell[][] {
        return Array.from({ length: this.size }, () =>
            Array.from({ length: this.size }, () => ({
                tile: TileTypes.DEFAULT,
                item: { name: '', description: '' },
            })),
        );
    }
}
