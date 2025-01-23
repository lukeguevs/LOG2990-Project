import { BoardService } from '@app/services/game/game.service';
import { Test, TestingModule } from '@nestjs/testing';
import { BoardController } from './game.controller';

describe('BoardController', () => {
  let controller: BoardController;
  let service: BoardService;

  const mockBoardService = {
    getAllGames: jest.fn(),
    getGame: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BoardController],
      providers: [
        {
          provide: BoardService,
          useValue: mockBoardService,
        },
      ],
    }).compile();

    controller = module.get<BoardController>(BoardController);
    service = module.get<BoardService>(BoardService);
  });

});