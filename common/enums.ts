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
    ITEM_1 = 'item-1-Potion',
    ITEM_2 = 'item-2-Dague',
    ITEM_3 = 'item-3-Bouclier',
    ITEM_4 = 'item-4-Poison',
    ITEM_5 = 'item-5-Revie',
    ITEM_6 = 'item-6-Dé',
    ITEM_7 = 'item-7',
    ITEM_FLAG = 'item-flag',
    ITEM_STARTING_POINT_RED = 'item-StartingPoint-red',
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

export enum CombatResults {
    ATTACK_DEFEATED = 'attackDefeated',
    ATTACK_NOT_DEFEATED = 'attackNotDefeated',
    ESCAPE_SUCCEEDED = 'escapeSucceeded',
    ESCAPE_FAILED = 'escapeFailed',
    NO_MORE_ESCAPES = 'noMoreEscapes',
    COMBAT_STARTED = 'combatStarted',
    TEST = 'test',
    ATTACK_SUCCESSFUL = "ATTACK_SUCCESSFUL",
}
