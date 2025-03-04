import { TileTypes } from './constants';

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
    maxSpeed?: number;
}
export interface Player {
    id: string;
    isHost: boolean;
    name?: string;
    avatar?: string;
    stats?: Stats;
    type?: VirtualPlayerTypes;
    victories?: number;
    position?: { x: number; y: number };
    lastDirection?: 'left' | 'right';
}

export interface Door {
    state: 'open' | 'closed';
    position: { x: number; y: number };
}

export interface Combat {
  attacker: string;
  defender: string;
  turn: string;
  escapeAttempts: { [playerId: string]: number };
  initialStats: {
      attacker: { life: number };
      defender: { life: number };
  };
}

export interface GameState {
  players: Player[];
  activePlayerId: string;
  doors: Door[];
  combat?: Combat;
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

export type Position = {
    x: number;
    y: number
}
export interface CreateGameResponse {
    roomId: string;
}
export interface ItemCell {
    name: string;
    description: string;
}

export interface BoardCell {
    tile: TileTypes;
    item: ItemCell;
    position?: Position;
    player?: Player;
}

export interface Grid {
    _id: string;
    name: string;
    description: string;
    gameMode: string;
    isHidden: boolean;
    gridSize: number;
    imagePayload: string;
    board: BoardCell[][];
    lastModified: string;
}
