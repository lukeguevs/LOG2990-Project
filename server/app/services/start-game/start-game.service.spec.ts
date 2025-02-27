import { GameService } from '@app/services/action-logic/action-logic.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { BoardService } from '@app/services/game/game.service';
import { Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { createStubInstance } from 'sinon';
import { StartGameService } from './start-game.service';

describe('StartGameService', () => {
    let service: StartGameService;
    let gameService: GameService;
    let gameRoom: GameRoomService;
    let boardService: BoardService;
    let logger: Logger;

    beforeEach(async () => {
        gameService = createStubInstance(GameService);
        gameRoom = createStubInstance(GameRoomService);
        boardService = createStubInstance(BoardService);
        logger = createStubInstance(Logger);

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                StartGameService,
                { provide: GameService, useValue: gameService },
                { provide: GameRoomService, useValue: gameRoom },
                { provide: BoardService, useValue: boardService },
                { provide: Logger, useValue: logger },
            ],
        }).compile();

        service = module.get<StartGameService>(StartGameService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

});