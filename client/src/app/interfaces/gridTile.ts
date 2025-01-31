export interface GridTile {
    tile: { name: string };
    item: { name: string; description: string };
}

export interface Grid {
    _id: string;
    name: string;
    description: string;
    gameMode: string;
    isHidden: boolean;
    gridSize: string;
    imagePayload: string;
    board: GridTile[][];
    lastModified: string;
}
