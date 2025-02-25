import {TileTypes} from './constants'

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

export interface Stats {
    life: number;
    speed: number;
    attack: number;
    defense: number;
}
export interface Player {
    id: string;
    isHost: boolean;
    name?: string;
    avatar?: string;
    stats?: Stats;
    type?: VirtualPlayerTypes;
}

export enum VirtualPlayerTypes {
    DEFENSIVE = 'Défensif',
    AGRESSIVE = 'Aggressif',
}

export interface RoomData {
    mapId?: string;
    playerMax: number;
    playerMin: number;
    players: Player[];
    selectedAvatars: string[];
    isLocked: boolean;
}

export interface CreateGameResponse {
    roomId: string;
}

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
