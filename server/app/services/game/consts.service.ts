import { CreateGameDto } from '@app/model/dto/create-game.dto';
import { ItemTypes, TileTypes } from '@common/constants';
import { BoardCell } from '@common/interfaces';

export const getValidFakeGame = (gameMode: string): CreateGameDto => {
    const gridSize = 10;
    const board: BoardCell[][] = Array.from({ length: gridSize }, () =>
        Array.from({ length: gridSize }, () => ({
            tile: TileTypes.DEFAULT,
            item: { name: '', description: '' },
        })),
    );
    board[0][0].item.name = ItemTypes.STARTING_POINT;
    board[0][1].item.name = ItemTypes.STARTING_POINT;
    board[0][2].item.name = 'Sword';
    board[0][3].item.name = 'Potion';

    return {
        name: getRandomString(),
        description: getRandomString(),
        gameMode,
        isHidden: false,
        gridSize,
        imagePayload: getRandomString(),
        lastModified: new Date().toISOString(),
        board,
    };
};

export const addTileToGame = (game: CreateGameDto, row: string, col: string, tileName: TileTypes, itemName?: string): CreateGameDto => {
    const rowNumber = Number(row);
    const colNumber = Number(col);

    game.board[rowNumber][colNumber] = {
        tile: tileName,
        ...(itemName ? { item: { name: itemName, description: '' } } : { item: { name: '', description: '' } }),
    };

    return game;
};

export const BASE_36 = 36;
export const TILE_PERCENTAGE = 0.51;
const getRandomString = (): string => (Math.random() + 1).toString(BASE_36).substring(2);
