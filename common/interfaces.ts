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

export type Player = {
    imageAvatar: string;
    name: string;
};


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
