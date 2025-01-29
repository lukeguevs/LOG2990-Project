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

export const TILE_IMAGES = new Map<string, string>([
    ['Eau', './assets/images/WaterTile.png'],
    ['Glace', './assets/images/IceTile.png'],
    ['Mur', './assets/images/WallTile.png'],
    ['PorteOuverte', './assets/images/OpenedDoor.png'],
    ['Porte', './assets/images/ClosedDoor.png'],
    ['TuileDeBase', './assets/images/GroundTile.png'],
]);

export enum TileTypes {
    ICE = 'Glace',
    WATER = 'Eau',
    DOOR = 'Porte',
    WALL = 'Mur',
    DEFAULT = 'TuileDeBase',
}

export const TILES = Object.values(TileTypes);

export const PRELOAD_TILES = ['TuileDeBase', 'PorteOuverte'];

export const TILE_DESCRIPTIONS = new Map<string, string>([
    [TileTypes.WATER, "Tuile d'eau, ralenti beaucoup le mouvement. Appuyer pour sélectionner."],
    [TileTypes.ICE, "Tuile de glace, n'affecte pas le mouvement. Appuyer pour sélectionner."],
    [TileTypes.DOOR, 'Permet de bloquer ou permettre le chemin.  Appuyer pour sélectionner.\n ' +
        "Si la porte est sélectionnée, cliquer sur une autre porte pour l'ouvrir."],
    [TileTypes.WALL, 'Bloque le chemin des joueurs.  Appuyer pour sélectionner.'],
]);

export const NON_TERRAIN_TILES = ['Porte', 'PorteOuverte', 'Mur'];
