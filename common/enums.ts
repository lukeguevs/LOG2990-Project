export enum VirtualPlayerTypes {
    DEFENSIVE = 'Défensif',
    AGRESSIVE = 'Aggressif',
}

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

export enum Players {
    SMALL_MAP = 2,
    MED_MAP = 4,
    BIG_MAP = 6,
}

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

export enum GameModes {
    CTF = 'CTF',
    CLASSIC = 'Classic',
}

export enum ItemId {
    Item1 = 'item-1',
    Item2 = 'item-2',
    Item3 = 'item-3',
    Item4 = 'item-4',
    Item5 = 'item-5',
    Item6 = 'item-6',
    Item7 = 'item-7',
    ItemFlag = 'item-flag',
    ItemStartingPointRed = 'item-StartingPoint-red',
}

export enum ItemCategory {
    ATTRIBUTES = 'Attributs',
    CONDITIONAL = 'Conditionnel',
    FUNCTIONING = 'Fonctionnement',
    RANDOM = 'Item Aléatoire',
    FLAG = 'Drapeau',
    STARTING = 'Positions de Départ',
}

export enum DoorState {
    OPEN = 'open',
    CLOSED = 'closed'
}

export enum Actions {
    ATTACK = 'attack',
    ESCAPE = 'escape',
    OPEN_DOOR = 'openDoor',
    CLOSE_DOOR = 'closeDoor',
    START_COMBAT = 'startCombat'
}
