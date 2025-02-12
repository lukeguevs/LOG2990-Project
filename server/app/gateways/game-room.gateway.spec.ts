import { Test, TestingModule } from '@nestjs/testing';
import { GameRoomGateway } from './game-room.gateway';

describe('GameRoomGateway', () => {
    let controller: GameRoomGateway;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [GameRoomGateway],
        }).compile();

        controller = module.get<GameRoomGateway>(GameRoomGateway);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
