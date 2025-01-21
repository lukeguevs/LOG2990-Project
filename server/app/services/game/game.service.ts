import { Game, GameDocument } from '@app/model/database/game';
import { GameDto } from '@app/model/dto/game.dto';
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class BoardService {
    constructor(
        @InjectModel(Game.name) public gameModel: Model<GameDocument>,
        private readonly logger: Logger,
    ) {
        this.start();
    }

    async start() {
        if ((await this.gameModel.countDocuments()) === 0) {
            await this.populateDB();
        }
    }

    async populateDB(): Promise<void> {
        const fakeGame: GameDto = {
            name: 'Test Game',
            description: 'A fake game for testing purposes.',
            gameMode: 'CTF',
            gridSize: '5x5',
            board: [
                [
                    { tile: { name: 'Wall', weight: 0 }, item: null },
                    { tile: { name: 'Door', weight: 1, status: 'closed' }, item: null },
                    { tile: { name: 'Wall', weight: 0 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: { name: 'Flag' } },
                ],
                [
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                    { tile: { name: 'Wall', weight: 0 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                ],
                [
                    { tile: { name: 'Wall', weight: 0 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                    { tile: { name: 'Wall', weight: 0 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                ],
                [
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: { name: 'Sword' } },
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                    { tile: { name: 'Wall', weight: 0 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                ],
                [
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                    { tile: { name: 'Terrain', weight: 1 }, item: null },
                    { tile: { name: 'Wall', weight: 0 }, item: null },
                    { tile: { name: 'Door', weight: 1, status: 'open' }, item: null },
                    { tile: { name: 'Wall', weight: 0 }, item: null },
                ],
            ],
            visibility: ''
        };

        this.logger.log('Populating the database with a fake game...');
        await this.gameModel.create(fakeGame);
    }
}
