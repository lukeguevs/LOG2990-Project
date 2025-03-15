export const MOCK_ROOM_ID = 'room123';
export const MOCK_MAP_ID = 'map123';
export const MOCK_PLAYERS = [
    { id: 'player1', name: 'Player 1', isHost: false, position: { x: 0, y: 0 }, startingPoint: { x: 0, y: 0 } },
    { id: 'player2', name: 'Player 2', isHost: true, position: { x: 0, y: 0 }, startingPoint: { x: 0, y: 0 } },
];

export const STARTING_POINT1 = { x: 4, y: 1 };
export const STARTING_POINT2 = { x: 9, y: 0 };

export const MOCK_ROOMS = new Map([[MOCK_ROOM_ID, { players: MOCK_PLAYERS, mapId: MOCK_MAP_ID }]]);
