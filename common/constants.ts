import { environment } from '../client/src/environments/environment';
import { ItemCategory, ItemId, StatsType, TileTypes } from './enums';
import { GroupedItem } from './interfaces';

export const STAT_PAIRS = {
    [StatsType.LIFE]: StatsType.SPEED,
    [StatsType.SPEED]: StatsType.LIFE,
    [StatsType.ATTACK]: StatsType.DEFENSE,
    [StatsType.DEFENSE]: StatsType.ATTACK,
};

export const DICE_ARRAY = [1, 2, 3, 4, 5, 6];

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
    [
        TileTypes.DOOR,
        'Permet de bloquer ou permettre le chemin.  Appuyer pour sélectionner.\n ' +
            "Si la porte est sélectionnée, cliquer sur une autre porte pour l'ouvrir.",
    ],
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

const STARTING_IMAGE_PATH = './assets/items/';

export const ITEM_IMAGE_MAP: Record<ItemId, string> = {
    [ItemId.Item1]: `${STARTING_IMAGE_PATH}1.png`,
    [ItemId.Item2]: `${STARTING_IMAGE_PATH}2.png`,
    [ItemId.Item3]: `${STARTING_IMAGE_PATH}3.png`,
    [ItemId.Item4]: `${STARTING_IMAGE_PATH}4.png`,
    [ItemId.Item5]: `${STARTING_IMAGE_PATH}5.png`,
    [ItemId.Item6]: `${STARTING_IMAGE_PATH}6.png`,
    [ItemId.Item7]: `${STARTING_IMAGE_PATH}7.png`,
    [ItemId.ItemFlag]: `${STARTING_IMAGE_PATH}flag.png`,
    [ItemId.ItemStartingPointRed]: `${STARTING_IMAGE_PATH}red.png`,
};
export const GROUPED_ITEMS: GroupedItem[] = [
    {
        sections: [
            {
                label: ItemCategory.ATTRIBUTES,
                items: [
                    [
                        { id: ItemId.Item1, image: ITEM_IMAGE_MAP[ItemId.Item1], tooltip: 'Item 1' },
                        { id: ItemId.Item2, image: ITEM_IMAGE_MAP[ItemId.Item2], tooltip: 'Item 2' },
                    ],
                ],
            },
            {
                label: ItemCategory.CONDITIONAL,
                items: [
                    [
                        { id: ItemId.Item3, image: ITEM_IMAGE_MAP[ItemId.Item3], tooltip: 'Item 3' },
                        { id: ItemId.Item4, image: ITEM_IMAGE_MAP[ItemId.Item4], tooltip: 'Item 4' },
                    ],
                ],
            },
            {
                label: ItemCategory.FUNCTIONING,
                items: [
                    [
                        { id: ItemId.Item5, image: ITEM_IMAGE_MAP[ItemId.Item5], tooltip: 'Item 5' },
                        { id: ItemId.Item6, image: ITEM_IMAGE_MAP[ItemId.Item6], tooltip: 'Item 6' },
                    ],
                ],
            },
            {
                label: ItemCategory.RANDOM,
                items: [[{ id: ItemId.Item7, image: ITEM_IMAGE_MAP[ItemId.Item7], tooltip: 'Item Aléatoire' }]],
            },
            {
                label: ItemCategory.FLAG,
                items: [[{ id: ItemId.ItemFlag, image: ITEM_IMAGE_MAP[ItemId.ItemFlag], tooltip: 'Drapeau' }]],
            },
            {
                label: ItemCategory.STARTING,
                items: [[{ id: ItemId.ItemStartingPointRed, image: ITEM_IMAGE_MAP[ItemId.ItemStartingPointRed], tooltip: 'Départ Joueur' }]],
            },
        ],
    },
];

export const DIGIT_MULTIPLIER = 10;
export const ID_LENGTH = 4;
export const HALF_PERCENTAGE = 0.5;
export const HALF_PERCENT = 50;
export const FULL_PERCENT = 100;

export const MAX_N_COLUMNS = 3;
export const LOADING_DOTS_INTERVAL = 500;
export const N_LOADING_DOTS = 3;

export const ESCAPE_PERCENTAGE = 0.3;

export const ERROR_CODE_MONGODB = 11000;
export const POPUP_LENGTH = 2000;
export const SNACKBAR_TIME = 3000;
export const TURN_DELAY = 4;
export const TURN_DELAY_MILLISECONDS = 4000;
export const RANDOMIZER = 0.5;
export const LONGER_SNACKBAR_TIME = 20000;
