import { Test, TestingModule } from '@nestjs/testing';
import { GameRoomGateway } from './game-room.gateway';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { GameRoomEvents } from '@common/gateway-events';
import { VirtualPlayerTypes } from '@common/enums';
import { TurnService } from '@app/services/turns/turn-service';
import { TimerService } from '@app/services/time/time.service';
import { mockRoom } from '@common/constants.spec';

describe('GameRoomGateway', () => {
    let gateway: GameRoomGateway;
    let gameRoomService: jest.Mocked<GameRoomService>;
    let mockLogger: jest.Mocked<Logger>;
    let mockServer: jest.Mocked<Server>;
    let client: jest.Mocked<Socket>;
    let broadcastAvatarUpdate: jest.SpyInstance;
    let broadcastRoomUpdate: jest.SpyInstance;

    beforeEach(async () => {
        gameRoomService = {
            hasRoom: jest.fn(),
            rooms: new Map(),
            kickPlayer: jest.fn(),
            toggleLock: jest.fn(),
            addVirtualPlayer: jest.fn(),
            removeClientFromRooms: jest.fn(),
            removeRoom: jest.fn(),
        } as unknown as jest.Mocked<GameRoomService>;

        mockLogger = {
            log: jest.fn(),
        } as unknown as jest.Mocked<Logger>;

        mockServer = {
            to: jest.fn().mockReturnThis(),
            emit: jest.fn(),
            sockets: {
                sockets: new Map(),
            },
        } as unknown as jest.Mocked<Server>;

        client = {
            join: jest.fn(),
            leave: jest.fn(),
            emit: jest.fn(),
            broadcast: {
                to: jest.fn().mockReturnThis(),
            },
            id: 'client1',
        } as unknown as jest.Mocked<Socket>;
        (client.broadcast.to as jest.Mock).mockReturnValue({
            emit: jest.fn(),
        });

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GameRoomGateway,
                { provide: GameRoomService, useValue: gameRoomService },
                { provide: Logger, useValue: mockLogger },
                { provide: TurnService, useClass: TurnService },
                { provide: TimerService, useClass: TimerService },
            ],
        }).compile();

        gateway = module.get<GameRoomGateway>(GameRoomGateway);
        gateway['server'] = mockServer;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        broadcastAvatarUpdate = jest.spyOn(gateway as any, 'broadcastAvatarUpdate');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        broadcastRoomUpdate = jest.spyOn(gateway as any, 'broadcastRoomUpdate');
    });

    it('should be defined', () => {
        expect(gateway).toBeDefined();
    });

    it('should handle join game', () => {
        const payload = { roomId: 'room1' };
        gameRoomService.hasRoom.mockReturnValue(true);

        gateway.handleJoinGame(client, payload);

        expect(client.join).toHaveBeenCalledWith(payload.roomId);
    });

    it('should handle avatar update', () => {
        const payload = { roomId: 'room1' };

        gateway.handleAvatarUpdate(client, payload);

        expect(broadcastAvatarUpdate).toHaveBeenCalledWith(payload.roomId);
    });

    it('should handle room update', () => {
        const payload = { roomId: 'room1' };
        gameRoomService.rooms.set(payload.roomId, { players: [], selectedAvatars: [], playerMin: 1, playerMax: 4, isLocked: false });

        gateway.handleRoomUpdate(client, payload);

        expect(mockLogger.log).toHaveBeenCalled();
        expect(broadcastRoomUpdate).toHaveBeenCalledWith(payload.roomId);
    });

    it('should handle kick player', () => {
        const payload = { player: 'player1', roomId: 'room1' };
        gameRoomService.hasRoom.mockReturnValue(true);
        gameRoomService.kickPlayer.mockReturnValue(true);
        mockServer.sockets.sockets.set(payload.player, client);

        gateway.handleKickPlayer(client, payload);

        expect(client.leave).toHaveBeenCalledWith(payload.roomId);
        expect(client.emit).toHaveBeenCalledWith(GameRoomEvents.KickUpdate, { message: 'Vous avez été retiré de la partie' });
        expect(broadcastRoomUpdate).toHaveBeenCalledWith(payload.roomId);
        expect(broadcastAvatarUpdate).toHaveBeenCalledWith(payload.roomId);
        expect(mockLogger.log).toHaveBeenCalledWith(`Player ${payload.player} kicked from room ${payload.roomId}`);
    });

    it('should handle toggle lock', () => {
        const payload = { roomId: 'room1' };
        gameRoomService.hasRoom.mockReturnValue(true);
        gameRoomService.toggleLock.mockReturnValue(true);

        gateway.handleToggleLock(client, payload);

        expect(mockServer.to).toHaveBeenCalledWith(payload.roomId);
    });

    it('should handle add virtual player', () => {
        const payload = { roomId: 'room1', type: VirtualPlayerTypes.AGRESSIVE };
        gameRoomService.hasRoom.mockReturnValue(true);

        gateway.handleAddVirtualPlayer(client, payload);

        expect(gameRoomService.addVirtualPlayer).toHaveBeenCalledWith(payload.roomId, payload.type);
        expect(broadcastRoomUpdate).toHaveBeenCalledWith(payload.roomId);
        expect(broadcastAvatarUpdate).toHaveBeenCalledWith(payload.roomId);
    });

    it('should handle start game', () => {
        const payload = { roomId: 'room1' };
        gameRoomService.hasRoom.mockReturnValue(true);

        gameRoomService.rooms.set(payload.roomId, mockRoom);

        gateway.handleStartGame(client, payload);

        expect(mockServer.to).toHaveBeenCalled();
    });

    it('should log after init', () => {
        gateway.afterInit();
        expect(mockLogger.log).toHaveBeenCalledWith('GameRoom WebSocket Gateway initialized');
    });

    it('should log client connection', () => {
        gateway.handleConnection(client);
        expect(mockLogger.log).toHaveBeenCalledWith(`Client connected: ${client.id}`);
    });

    it('should handle client disconnect', () => {
        gameRoomService.removeClientFromRooms.mockReturnValue({ isHost: true, roomId: 'room1' });

        gateway.handleDisconnect(client);

        expect(mockLogger.log).toHaveBeenCalledWith(`Client disconnected: ${client.id}`);
        expect(client.broadcast.to).toHaveBeenCalledWith('room1');
        expect(gameRoomService.removeRoom).toHaveBeenCalledWith('room1');
    });
    it('should broadcast avatar update', () => {
        const roomId = 'room1';
        gameRoomService.rooms.set(roomId, { players: [], selectedAvatars: [], playerMin: 1, playerMax: 4, isLocked: false });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (gateway as any).broadcastAvatarUpdate(roomId);
        expect(mockServer.to).toHaveBeenCalledWith(roomId);
        expect(mockServer.to(roomId).emit).toHaveBeenCalledWith(GameRoomEvents.AvatarUpdate, {
            selectedAvatars: [],
        });
    });
    it('should handle client disconnect for non-host', () => {
        const roomId = 'room1';
        gameRoomService.removeClientFromRooms.mockReturnValue({ isHost: false, roomId });

        gateway.handleDisconnect(client);

        expect(mockLogger.log).toHaveBeenCalledWith(`Client disconnected: ${client.id}`);
        expect(broadcastRoomUpdate).toHaveBeenCalledWith(roomId);
        expect(broadcastAvatarUpdate).toHaveBeenCalledWith(roomId);
    });
});
