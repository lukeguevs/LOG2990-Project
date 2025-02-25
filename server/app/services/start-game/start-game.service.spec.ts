import { Test, TestingModule } from '@nestjs/testing';
import { StartGameService } from './start-game.service';

describe('StartGameService', () => {
    let service: StartGameService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [StartGameService],
        }).compile();

        service = module.get<StartGameService>(StartGameService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
