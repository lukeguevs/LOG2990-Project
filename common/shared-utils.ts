import { ITEM_IMAGE_MAP, VALID_TERRAINS } from './constants';
import { ItemId, TileTypes } from './enums';
import { BoardCell, Item } from './interfaces';
import { Position } from './types';

export const DIRECTIONS: [number, number][] = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
];

export const newDate = () => {
    return new Date().toLocaleTimeString('en-GB', { hour12: false });
};


export const isValidMove = (
    position: Position,
    board: BoardCell[][],
    visitedCells: Set<string>,
    validTerrains: Set<TileTypes>
): boolean => {
    const { x, y } = position;
    return (
        x >= 0 &&
        x < board.length &&
        y >= 0 &&
        y < board[0].length &&
        validTerrains.has(board[x][y]?.tile as TileTypes) &&
        !visitedCells.has(`${x},${y}`)
    );
};

export const dfs = (
    position: Position,
    board: BoardCell[][],
    visitedCells: Set<string>
): void => {
    const { x, y } = position;
    visitedCells.add(`${x},${y}`);

    for (const [dx, dy] of DIRECTIONS) {
        const newX = x + dx;
        const newY = y + dy;

        if (isValidMove({ x: newX, y: newY }, board, visitedCells, VALID_TERRAINS)) {
            dfs({ x: newX, y: newY }, board, visitedCells);
        }
    }
};

export const createItem = (id: ItemId, tooltip: string): Item => {
    return {
        id,
        image: ITEM_IMAGE_MAP[id],
        tooltip,
        selected: false,
        uniqueId: crypto.randomUUID()
    };
};

