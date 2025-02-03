import { TileType } from "./enum";

export const gameData = {
    name: 'test',
    description: 'test',
    imagePayload: 'test',
    gameMode: 'CTF',
    gridSize: 10,
    board: [
        [
            { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.BASE, item: '' }
        ],
        [
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: 'StartingPoint' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }
        ],
        [
            { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' },
            { tile: TileType.BASE, item: '' }
        ],
        [
            { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }
        ],
        [
            { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' },
            { tile: TileType.BASE, item: '' }
        ],
        [
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }
        ],
        [
            { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.BASE, item: 'StartingPoint' }
        ],
        [
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.BASE, item: 'potion' }
        ],
        [
            { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' },
            { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' },
            { tile: TileType.BASE, item: 'sword' }
        ],
        [
            { tile: TileType.BASE, item: '' }, { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }, { tile: TileType.BASE, item: '' }, { tile: TileType.BASE, item: '' },
            { tile: TileType.ICE, item: '' }
        ]
    ],
};


export const validGameId = '123';
export const SMALL_GRID_SIZE = 10;
export const FAKE_ID = '123';
