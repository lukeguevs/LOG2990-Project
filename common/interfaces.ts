import { TileType } from "./enum";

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
    tile: TileType;
    item: string;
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




