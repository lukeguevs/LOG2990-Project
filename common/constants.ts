import { environment } from '../client/src/environments/environment';
import { ItemCategory, ItemId, StatsType, TileTypes } from './enums';
import { GroupedItem } from './interfaces';

export const STAT_PAIRS = {
    [StatsType.LIFE]: StatsType.SPEED,
    [StatsType.SPEED]: StatsType.LIFE,
    [StatsType.ATTACK]: StatsType.DEFENSE,
    [StatsType.DEFENSE]: StatsType.ATTACK,
};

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
export const MAX_INVENTORY_SIZE = 2;

export const BASE_STAT = 4;
export const MAX_STAT = 6;
export const BOOST = 2;

export const MOVEMENT_DELAY = 150;

export const CARD_HEIGHT = 17.75;

export const FORMAT_CHARACTERS = 19;
export const HOUR_CHANGE = 5;

export const GAME_ROOM_URL = `${environment.serverUrl}/game-room`;
export const VALID_TERRAINS = new Set([TileTypes.ICE, TileTypes.WATER, TileTypes.DEFAULT, TileTypes.DOOR, TileTypes.OPENED_DOOR]);
export const ITEM_VALID_TERRAINS = new Set([TileTypes.ICE, TileTypes.WATER, TileTypes.DEFAULT, TileTypes.OPENED_DOOR]);
export const TURN_TIME = 30;
export const COMBAT_TURN_TIME = 50;
export const REDUCED_COMBAT_TIME = 31;
const STARTING_IMAGE_PATH = './assets/items/';

export const ADJACENT_POSITIONS = [
    { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, 
];

export const EXTENDED_DIRECTIONS = [
    { x: -1, y: -1 }, { x: 1, y: -1 }, { x: -1, y: 1 }, { x: 1, y: 1 },
    { x: 2, y: 0 }, { x: -2, y: 0 }, { x: 0, y: 2 }, { x: 0, y: -2 },
    { x: 1, y: -2 }, { x: -1, y: -2 }, { x: 1, y: 2 }, { x: -1, y: 2 },
    { x: 2, y: -1 }, { x: -2, y: -1 }, { x: 2, y: 1 }, { x: -2, y: 1 },
    { x: -2, y: -2 }, { x: 2, y: -2 }, { x: -2, y: 2 }, { x: 2, y: 2 },
    { x: 3, y: 0 }, { x: -3, y: 0 }, { x: 0, y: 3 }, { x: 0, y: -3 },
];



export const ITEM_IMAGE_MAP: Record<ItemId, string> = {
    [ItemId.ITEM_1]: `${STARTING_IMAGE_PATH}1.png`,
    [ItemId.ITEM_2]: `${STARTING_IMAGE_PATH}2.png`,
    [ItemId.ITEM_3]: `${STARTING_IMAGE_PATH}3.png`,
    [ItemId.ITEM_4]: `${STARTING_IMAGE_PATH}4.png`,
    [ItemId.ITEM_5]: `${STARTING_IMAGE_PATH}5.png`,
    [ItemId.ITEM_6]: `${STARTING_IMAGE_PATH}6.png`,
    [ItemId.ITEM_7]: `${STARTING_IMAGE_PATH}7.png`,
    [ItemId.ITEM_FLAG]: `${STARTING_IMAGE_PATH}flag.png`,
    [ItemId.ITEM_STARTING_POINT_RED]: `${STARTING_IMAGE_PATH}red.png`,
};
export const GROUPED_ITEMS: GroupedItem[] = [
    {
        sections: [
            {
                label: ItemCategory.ATTRIBUTES,
                items: [
                    [
                        { id: ItemId.ITEM_1, image: ITEM_IMAGE_MAP[ItemId.ITEM_1], tooltip: 'Vous donne +2 Vies et -1 défense', isOffensive: false} ,
                        { id: ItemId.ITEM_3, image: ITEM_IMAGE_MAP[ItemId.ITEM_3], tooltip: 'Vous donne +2 défense et -1 attaque', isOffensive: false},
                    ],
                ],
            },
            {
                label: ItemCategory.CONDITIONAL,
                items: [
                    [
                        { id: ItemId.ITEM_2, image: ITEM_IMAGE_MAP[ItemId.ITEM_2], tooltip: 'Si vous avez 3 Vies ou moins vous avez +2 attaque', isOffensive: true},
                        { id: ItemId.ITEM_4, image: ITEM_IMAGE_MAP[ItemId.ITEM_4], tooltip: "Si vous avez moins que 2 Vies votre adversaire ne peut pas faire plus qu'un dégat à la fois", isOffensive: false},
                    ],
                ],
            },
            {
                label: ItemCategory.FUNCTIONING,
                items: [
                    [
                        { id: ItemId.ITEM_5, image: ITEM_IMAGE_MAP[ItemId.ITEM_5], tooltip: 'Une deuxième vie est alloué lors de la première défaite du combat', isOffensive: false},
                        { id: ItemId.ITEM_6, image: ITEM_IMAGE_MAP[ItemId.ITEM_6], tooltip: 'Chaque fois que vous lancé un dé vous avez soit le maximum du dé ou le maximum moins un', isOffensive: true },
                    ],
                ],
            },
            {
                label: ItemCategory.RANDOM,
                items: [[{ id: ItemId.ITEM_7, image: ITEM_IMAGE_MAP[ItemId.ITEM_7], tooltip: 'Item Aléatoire' }]],
            },
            {
                label: ItemCategory.FLAG,
                items: [[{ id: ItemId.ITEM_FLAG, image: ITEM_IMAGE_MAP[ItemId.ITEM_FLAG], tooltip: 'Drapeau' }]],
            },
            {
                label: ItemCategory.STARTING,
                items: [[{ id: ItemId.ITEM_STARTING_POINT_RED, image: ITEM_IMAGE_MAP[ItemId.ITEM_STARTING_POINT_RED], tooltip: 'Départ Joueur' }]],
            },
        ],
    },
];

export const DIGIT_MULTIPLIER = 10;
export const ID_LENGTH = 4;
export const HALF_PERCENT = 50;
export const FULL_PERCENT = 100;
export const DOM_DELAY = 50;
export const HALF_PERCENTAGE = 0.5;

export const MAX_N_COLUMNS = 3;
export const LOADING_DOTS_INTERVAL = 500;
export const N_LOADING_DOTS = 3;

export const ESCAPE_PERCENTAGE = 0.3;

export const ERROR_CODE_MONGODB = 11000;
export const POPUP_LENGTH = 3000;
export const SNACKBAR_TIME = 3000;
export const TURN_DELAY = 3;
export const RANDOMIZER = 0.5;
export const LONGER_SNACKBAR_TIME = 8000;
export const COMBAT_TIME = 5;
export const WINNING_CONDITION = 3;
export const DEBOUNCE_TIME = 100;
export const ICE_DEBUFF = 2;
export const MAX_ESCAPE_ATTEMPTS = 2;

export const MS_IN_SECOND = 1000;
export const SECONDS_IN_MINUTE = 60;
export const PADDED_SECONDS = 10;
export const MAX_LISTENERS = 15;
export const ITEM_DROP_DELAY = 5000;
