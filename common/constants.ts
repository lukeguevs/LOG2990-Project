export enum ItemCounts {
    SMALL_ITEM = 2,
    MED_ITEM = 4,
    BIG_ITEM = 6,
}

export enum GameSizes {
    SMALL = 10,
    MED = 15,
    BIG = 20,
}

export enum TileTypes {
    ICE = 'Glace',
    WATER = 'Eau',
    DOOR = 'Porte',
    WALL = 'Mur',
    OPENED_DOOR = 'PorteOuverte',
    DEFAULT = 'TuileDeBase',
}

export type Game = {
    _id: string;
    name: string;
    description: string;
    gameMode: string;
    isHidden: boolean;
    gridSize: number;
    imagePayload: string;
    lastModified: string;
};

export interface BoardCell {
    tile: TileTypes;
    item: {name: string, description: string};

}

export interface Grid {
    _id: string;
    name: string;
    description: string;
    gameMode: string;
    isHidden: boolean;
    gridSize: string;
    imagePayload: string;
    board: BoardCell[][];
    lastModified: string;
}


export interface Grid {
    _id: string;
    name: string;
    description: string;
    gameMode: string;
    isHidden: boolean;
    gridSize: string;
    imagePayload: string;
    board: BoardCell[][];
    lastModified: string;
}


export const TILE_IMAGES = new Map<string, string>([
    [TileTypes.WATER, './assets/images/WaterTile.png'],
    [TileTypes.ICE, './assets/images/IceTile.png'],
    [TileTypes.WALL, './assets/images/WallTile.png'],
    [TileTypes.OPENED_DOOR, './assets/images/OpenedDoor.png'],
    [TileTypes.DOOR, './assets/images/ClosedDoor.png'],
    [TileTypes.DEFAULT, './assets/images/GroundTile.png'],
]);

export const TILES = Object.values(TileTypes);

export const PRELOAD_TILES = [TileTypes.DEFAULT, TileTypes.OPENED_DOOR];

export const TILE_DESCRIPTIONS = new Map<string, string>([
    [TileTypes.WATER, "Tuile d'eau, ralenti beaucoup le mouvement. Appuyer pour sélectionner."],
    [TileTypes.ICE, "Tuile de glace, n'affecte pas le mouvement. Appuyer pour sélectionner."],
    [TileTypes.DOOR, 'Permet de bloquer ou permettre le chemin.  Appuyer pour sélectionner.\n ' +
        "Si la porte est sélectionnée, cliquer sur une autre porte pour l'ouvrir."],
    [TileTypes.WALL, 'Bloque le chemin des joueurs.  Appuyer pour sélectionner.'],
]);

export const NON_TERRAIN_TILES = [TileTypes.DOOR, TileTypes.OPENED_DOOR, TileTypes.WALL];


export const GRID_SIZE_ITEMS = new Map<string, number>([
    ['10', 2],
    ['15', 4],
    ['20', 6],
]);
