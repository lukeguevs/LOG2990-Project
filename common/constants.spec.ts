import{TileTypes} from './constants'
import{Game} from './interfaces'


export const GAME_DATA = {
    name: 'test',
    description: 'test',
    imagePayload: 'test',
    gameMode: 'CTF',
    gridSize: 10,
    board: [
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: 'StartingPoint', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: 'sword', description: '' } }
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }, { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } }
        ]
    ],
};

export const GAME_DATA_2:Game[] = [
    {
        _id: '1',
        name: 'Battle Arena',
        description: 'A fast-paced multiplayer battle game.',
        gameMode: 'CTF',
        isHidden: false,
        gridSize: 20,
        imagePayload: '',
        lastModified: '2025-01-28T10:00:00Z',
    },
    {
        _id: '2',
        name: 'Classique',
        description: 'Find the hidden treasures before your opponents!',
        gameMode: 'CTF',
        isHidden: true,
        gridSize: 15,
        imagePayload: '',
        lastModified: '2025-01-27T15:30:00Z',
    },
    {
        _id: '3',
        name: 'Classique',
        description: 'Navigate through complex mazes and escape!',
        gameMode: 'Classique',
        isHidden: false,
        gridSize: 10,
        imagePayload: '',
        lastModified: '2025-01-26T08:45:00Z',
    },
    {
        _id: '4',
        name: 'Space Invaders',
        description: 'Defend the galaxy from waves of alien invaders.',
        gameMode: 'CTF',
        isHidden: false,
        gridSize: 20,
        imagePayload: '',
        lastModified: '2025-01-25T14:20:00Z',
    },
];