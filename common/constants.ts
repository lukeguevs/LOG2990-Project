import { environment } from '../client/src/environments/environment';

export enum ItemCounts {
    SMALL_ITEM = 2,
    MED_ITEM = 4,
    BIG_ITEM = 6,
}
export enum StatsType {
    LIFE = 'life',
    SPEED = 'speed',
    ATTACK = 'attack',
    DEFENSE = 'defense',
}
export const statPairs = {
    [StatsType.LIFE]: StatsType.SPEED,
    [StatsType.SPEED]: StatsType.LIFE,
    [StatsType.ATTACK]: StatsType.DEFENSE,
    [StatsType.DEFENSE]: StatsType.ATTACK
};
export enum Players{
    SMALL_MAP = 2,
    MED_MAP = 4,
    BIG_MAP = 6,
}

export const DICE_ARRAY = [1, 2, 3, 4, 5, 6];

export enum GameSizes {
    SMALL = 10,
    MEDIUM = 15,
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

export enum ItemTypes {
    STARTING_POINT = 'StartingPoint',
    FLAG = 'flag',
    ITEM = 'item',
}

export enum Directions {
    UP = 'up',
    DOWN = 'down',
    LEFT = 'left',
    RIGHT = 'right',
}

export const TILE_IMAGES = new Map<string, string>([
    [TileTypes.WATER, './assets/images/water_tile.png'],
    [TileTypes.ICE, './assets/images/ice_tile.png'],
    [TileTypes.WALL, './assets/images/wall_tile.png'],
    [TileTypes.OPENED_DOOR, './assets/images/opened_door.png'],
    [TileTypes.DOOR, './assets/images/closed_door.png'],
    [TileTypes.DEFAULT, './assets/images/ground_tile.png'],
]);

export const TILE_COST = new Map<string, number>([
    [TileTypes.WATER, 2],
    [TileTypes.ICE, 0],
    [TileTypes.OPENED_DOOR, 1],
    [TileTypes.DEFAULT, 1],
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

export const MAX_PLAYER = new Map<number, number>([
    [10, 2],
    [15, 4],
    [20, 6],
]);

export enum GameModes {
    CTF = 'CTF',
    CLASSIC = 'Classic',
}

export const MIN_PLAYER = 2;

export const BASE_STAT = 4;
export const MAX_STAT = 6;
export const BOOST = 2;

export const MOVEMENT_DELAY = 150;

export const CARD_HEIGHT = 17.75;

export const FORMAT_CHARACTERS = 19;
export const HOUR_CHANGE = 5;

export const GAME_ROOM_URL = `${environment.serverUrl}/game-room`;
export const VALID_TERRAINS = new Set([TileTypes.ICE, TileTypes.WATER, TileTypes.DEFAULT, TileTypes.DOOR, TileTypes.OPENED_DOOR]);
export const TURN_TIME = 30;

export const POPUP_LENGTH = 5000;
