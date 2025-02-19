import { Test, TestingModule } from '@nestjs/testing';
import { GameRoomGateway } from './game-room.gateway';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { Logger } from '@nestjs/common';
import { Server } from 'socket.io';

describe('GameRoomGateway', () => {
    let gateway: GameRoomGateway;
    let gameRoomService: jest.Mocked<GameRoomService>;
    let mockLogger: jest.Mocked<Logger>;
    let mockServer: jest.Mocked<Server>;

    beforeEach(async () => {
        gameRoomService = {
            createGameRoom: jest.fn(),
            hasRoom: jest.fn(),
            joinGameRoom: jest.fn(),
            selectAvatar: jest.fn(),
            getSelectedAvatars: jest.fn(),
            isLocked: jest.fn(),
            kickPlayer: jest.fn(),
            toggleLock: jest.fn(),
            addVirtualPlayer: jest.fn(),
            removeClientFromRooms: jest.fn(),
            rooms: new Map(),
        } as unknown as jest.Mocked<GameRoomService>;

        mockLogger = {
            log: jest.fn(),
        } as unknown as jest.Mocked<Logger>;

        mockServer = {
            to: jest.fn().mockReturnThis(),
            emit: jest.fn(),
        } as unknown as jest.Mocked<Server>;

        const module: TestingModule = await Test.createTestingModule({
            providers: [GameRoomGateway, { provide: GameRoomService, useValue: gameRoomService }, { provide: Logger, useValue: mockLogger }],
        }).compile();

        gateway = module.get<GameRoomGateway>(GameRoomGateway);
        gateway['server'] = mockServer;
    });

    it('should be defined', () => {
        expect(gateway).toBeDefined();
    });

    describe('handleCreateGame', () => {
        it('should create a new game room', () => {
            // Test creating a new game room
        });

        it('should handle errors when creating a game room', () => {
            // Test error handling when creating a game room fails
        });
    });

    describe('handleJoinGame', () => {
        it('should allow a player to join an existing room', () => {
            // Test joining an existing room
        });

        it('should handle non-existent rooms', () => {
            // Test joining a non-existent room
        });

        it('should handle locked rooms', () => {
            // Test joining a locked room
        });
    });

    describe('handleSelectAvatar', () => {
        it('should allow selecting an available avatar', () => {
            // Test selecting an available avatar
        });

        it('should handle selecting an already chosen avatar', () => {
            // Test selecting an already chosen avatar
        });

        it('should handle locked rooms', () => {
            // Test selecting an avatar in a locked room
        });
    });

    describe('handleAvatarUpdate', () => {
        it('should broadcast avatar updates', () => {
            // Test broadcasting avatar updates
        });
    });

    describe('handleKickPlayer', () => {
        it('should kick a player from the room', () => {
            // Test kicking a player from the room
        });
    });

    describe('handleToggleLock', () => {
        it('should toggle the room lock status', () => {
            // Test toggling the room lock status
        });
    });

    describe('handleAddVirtualPlayer', () => {
        it('should add a virtual player to the room', () => {
            // Test adding a virtual player to the room
        });
    });

    describe('handleConnection', () => {
        it('should log when a client connects', () => {
            // Test logging client connection
        });
    });

    describe('handleDisconnect', () => {
        it('should handle client disconnection', () => {
            // Test handling client disconnection
        });

        it('should handle host disconnection', () => {
            // Test handling host disconnection
        });
    });
});
