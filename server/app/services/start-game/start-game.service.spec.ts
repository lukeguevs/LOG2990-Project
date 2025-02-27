import { Test, TestingModule } from '@nestjs/testing';
import { StartGameService } from './start-game.service';
import { Logger } from '@nestjs/common';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { BoardService } from '@app/services/game/game.service';
import { GameService } from '@app/services/action-logic/action-logic.service';

describe('StartGameService', () => {
    let service: StartGameService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                StartGameService,
                Logger,
                GameRoomService,
                BoardService,
                GameService,
                {
                    provide: 'GameModel',
                    useValue: {},
                },
            ],
        }).compile();

        service = module.get<StartGameService>(StartGameService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
