import { GameDto } from '@app/model/dto/game.dto';

export const gameData: GameDto = {
    name: 'test',
    description: 'test',
    imagePayload: 'test',
    gameMode: 'CTF',
    gridSize: 10,
    board: [
        [{ tile: { name: 'TuileDeBase' } }, { tile: { name: 'Mur' } }, { tile: { name: 'Mur' } }],
        [
            { tile: { name: 'TuileDeBase' } },
            { tile: { name: 'TuileDeBase' }, item: { name: 'StartingPoint' } },
            { tile: { name: 'Glace' }, item: { name: 'StartingPoint' } },
        ],
        [{ tile: { name: 'TuileDeBase' } }, { tile: { name: 'TuileDeBase' } }, { tile: { name: 'TuileDeBase' }, item: { name: 'flag' } }],
    ],
};

export const validGameId = '123';
