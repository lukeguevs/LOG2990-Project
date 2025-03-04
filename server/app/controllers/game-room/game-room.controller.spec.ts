import { GameRoomService } from '@app/services/game-room/game-room.service';
import { Player } from '@common/interfaces';
import { HttpException, Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { GameRoomController } from './game-room.controller';

describe('GameRoomController', () => {
    let controller: GameRoomController;
    let gameRoomService: jest.Mocked<GameRoomService>;
    let logger: jest.Mocked<Logger>;

    beforeEach(async () => {
        const mockGameRoomService = {
            createGameRoom: jest.fn(),
            hasRoom: jest.fn(),
            isLocked: jest.fn(),
            selectAvatar: jest.fn(),
        };

        const mockLogger = {
            log: jest.fn().mockReturnValue(undefined),
            error: jest.fn().mockReturnValue(undefined),
        };
        

        const module: TestingModule = await Test.createTestingModule({
            controllers: [GameRoomController],
            providers: [
                { provide: GameRoomService, useValue: mockGameRoomService },
                { provide: Logger, useValue: mockLogger },
            ],
        }).compile();

        controller = module.get<GameRoomController>(GameRoomController);
        gameRoomService = module.get(GameRoomService);
        logger = module.get(Logger);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('createRoom', () => {
        it('should create a room successfully', async () => {
            const gameId = 'game123';
            const roomId = 'room456';
            gameRoomService.createGameRoom.mockResolvedValue(roomId);

            const result = await controller.createRoom(gameId);

            expect(result).toEqual({ roomId });
            expect(logger.log).toHaveBeenCalledWith(`New room created: ${roomId} for game ${gameId}`);
        });

        it('should throw an exception when room creation fails', async () => {
            const gameId = 'game123';
            gameRoomService.createGameRoom.mockRejectedValue(new Error('Creation failed'));

            await expect(controller.createRoom(gameId)).rejects.toThrow(HttpException);
            expect(logger.error).toHaveBeenCalled();
        });
    });

    describe('validateCode', () => {
        it('should return successfully for an existing and unlocked room', () => {
            const roomId = 'room123';
            gameRoomService.hasRoom.mockReturnValue(true);
            gameRoomService.isLocked.mockReturnValue(false);

            expect(() => controller.validateCode(roomId)).not.toThrow();
        });
        it('should throw an exception for a locked room', () => {
            const roomId = 'room123';
            gameRoomService.hasRoom.mockReturnValue(true);
            gameRoomService.isLocked.mockReturnValue(true);

            expect(() => controller.validateCode(roomId)).toThrow(HttpException);
        });

        it('should throw an exception for a non-existent room', () => {
            const roomId = 'room123';
            gameRoomService.hasRoom.mockReturnValue(false);

            expect(() => controller.validateCode(roomId)).toThrow(HttpException);
        });
    });

    describe('selectAvatar', () => {
        it('should select an avatar successfully', () => {
            const payload = { roomId: 'room123', player: { id: 'player1' } as Player };
            const updatedPlayer = { ...payload.player, avatar: 'avatar1' };
            gameRoomService.selectAvatar.mockReturnValue(updatedPlayer);

            const result = controller.selectAvatar(payload);

            expect(result).toEqual({ player: updatedPlayer });
        });

        it('should throw an exception when avatar selection fails', () => {
            const payload = { roomId: 'room123', player: { id: 'player1' } as Player };
            gameRoomService.selectAvatar.mockReturnValue(null);

            expect(() => controller.selectAvatar(payload)).toThrow(HttpException);
        });
    });
});
