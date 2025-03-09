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
    position?: Position;
    lastDirection?: 'left' | 'right';
}
export interface Door {
    state: 'open' | 'closed';
    position: Position;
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
    currentTurn: Player;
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

export interface QueueItem {
    position: Position;
    cost: number;
    path: Path;
    turns: number;
    lastDirection?: string;
}

export interface Path {
    positions: Position[];
    cost: number;
    turns: number;
}

export interface PathfindingResult {
    path?: Path;
    reachableTiles: Position[];
}

export interface Neighbor {
    position: Position;
    direction: string;
}

export interface ProcessNeighborsParams {
    grid: Grid;
    position: Position;
    path: Path;
    cost: number;
    turns: number;
    lastDirection?: string;
    costs: Map<string, number>;
    queue: QueueItem[];
    maxSpeed: number;
}

export interface AddToQueueParams {
    queue: QueueItem[];
    neighbor: Neighbor;
    newCost: number;
    path: Path;
    newTurns: number;
    direction: string;
}

export interface PlayerDisconnect {
    isHost: boolean;
    roomId: string;
}

export interface SocketPayload {
    roomId: string;
}

export interface KickPayload extends SocketPayload {
    player: string;
    roomId: string;
}

export interface VirtualPlayerPayload extends SocketPayload {
    type: VirtualPlayerTypes;
    roomId: string;
}
export interface SelectAvatarPayload extends SocketPayload {
    player: Player;
    roomId: string;
}

export interface SelectedAvatars {
    selectedAvatars: string[];
}
