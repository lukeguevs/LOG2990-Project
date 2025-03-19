import { MAX_PLAYER } from './constants';
import { Directions, TileTypes } from './enums';
import { Combat, Player, RoomData } from './interfaces';
import { Game } from './types';

export const validGameId = '123';
export const FAKE_ID = '123';

export const GAME_DATA = {
    name: 'test',
    description: 'test',
    imagePayload: 'test',
    gameMode: 'CTF',
    gridSize: 10,
    board: [
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: 'StartingPoint', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: 'sword', description: '' } },
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
        ],
        [
            { tile: TileTypes.DEFAULT, item: { name: 'StartingPoint', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.ICE, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
            { tile: TileTypes.DEFAULT, item: { name: '', description: '' } },
        ],
    ],
};


export const GAME_ARRAY_1: Game[] = [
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

export const MOCK_PLAYERS: Player[] = [
  {
    id: 'player1000',
    isHost: true,
    name: 'Player 1',
    avatar: 'Archer',
    stats: {
      life: 100,
      speed: 10,
      attack: 15,
      defense: 5,
      maxSpeed: 20,
    },
    victories: 5,
    position: { x: 0, y: 0 },
    lastDirection: Directions.RIGHT,
  },
  {
    id: 'player2',
    isHost: false,
    name: 'Player 2',
    avatar: 'Golden Punch',
    stats: {
      life: 80,
      speed: 12,
      attack: 18,
      defense: 8,
      maxSpeed: 25,
    },
    victories: 5,
    position: { x: 1, y: 1 },
    lastDirection: Directions.RIGHT,
  },
  {
    id: 'player3',
    isHost: false,
    name: 'Player 3',
    avatar: 'IceWolf',
    stats: {
        life: 90,
        speed: 11,
        attack: 14,
        defense: 6,
        maxSpeed: 22,
    },
    victories: 3,
    position: { x: 2, y: 2 },
    lastDirection: Directions.LEFT,
    }
];

export const MOCK_COMBAT: Combat = {
    attacker: 'player1000',
    defender: 'player2',
    turn: 'yes',
    initialStats: {
        attacker: {
            life: 10,
            speed: 10,
            attack: 10,
            defense: 10,
            maxSpeed: 10,
            maxLife: 10,
        },
        defender: {
            life: 10,
            speed: 10,
            attack: 10,
            defense: 10,
            maxSpeed: 10,
            maxLife: 10,
        },
    },
}


export const MOCK_ROOM: RoomData = {
    mapId: 'map1',
    playerMax: 4,
    playerMin: 2,
    players: MOCK_PLAYERS,
    selectedAvatars: ['avatar1.png', 'avatar2.png', 'avatar3.png'],
    isLocked: false,
    currentTurn: MOCK_PLAYERS[0],
    map:  {
        _id: 'string',
        board: GAME_DATA.board,
        description: 'string',
        gameMode: 'string',
        gridSize: 0,
        imagePayload: 'string',
        isHidden: false,
        lastModified: 'string',
        name: 'string',
    },
};
export const RANDOM_FRACTION2 = 0.6;

export const TIME_BELOW_THRESHOLD = 3;
export const TIME_ABOVE_THRESHOLD = 6;

export const MAX_PLAYERS_2 = Array.from(MAX_PLAYER.entries())[0][1];
export const MAX_PLAYERS_4 = Array.from(MAX_PLAYER.entries())[1][1];
export const MAX_PLAYERS_6 = Array.from(MAX_PLAYER.entries())[2][1];
