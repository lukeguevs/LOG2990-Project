import { Test, TestingModule } from '@nestjs/testing';
import { ChatService } from './chat.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { Message } from '@common/interfaces';
import { MOCK_PLAYERS, MOCK_ROOM } from '@common/constants.spec';

describe('ChatService', () => {
    let chatService: ChatService;
    let gameRoomService: GameRoomService;
    const player = MOCK_PLAYERS[0];

    beforeEach(async () => {
        MOCK_ROOM.messages = [];
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ChatService,
                {
                    provide: GameRoomService,
                    useValue: {
                        rooms: new Map(),
                    },
                },
            ],
        }).compile();

        chatService = module.get<ChatService>(ChatService);
        gameRoomService = module.get<GameRoomService>(GameRoomService);
    });

    it('should be defined', () => {
        expect(chatService).toBeDefined();
    });

    it('should add a message to the correct game room', () => {
        const roomId = 'room1';
        gameRoomService.rooms.set(roomId, MOCK_ROOM);
        const message: Message = { player, message: 'Hello', time: new Date().toISOString() };

        chatService.addMessage(message, roomId);

        expect(gameRoomService.rooms.get(roomId).messages).toContain(message);
    });

    it('should retrieve messages from the correct game room', () => {
        const roomId = 'room1';
        const messages: Message[] = [{ player, message: 'Hello', time: new Date().toISOString() }];
        gameRoomService.rooms.set(roomId, MOCK_ROOM);
        chatService.addMessage(messages[0], roomId);

        const retrievedMessages = chatService.getMessages(roomId);
        expect(retrievedMessages).toEqual(messages);
    });
});
