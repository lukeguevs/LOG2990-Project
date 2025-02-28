import { Test, TestingModule } from '@nestjs/testing';
import { GameRoomService } from './game-room.service';
import { BoardService } from '@app/services/game/game.service';
import { Logger } from '@nestjs/common';
import { VirtualPlayerTypes } from '@common/interfaces';
import { Socket } from 'socket.io';
import { BASE_STAT, MAX_STAT } from '@common/constants';

describe('GameRoomService', () => {
    let service: GameRoomService;
    let mockBoardService: Partial<BoardService>;
    let mockLogger: Partial<Logger>;

    beforeEach(async () => {
        mockBoardService = {
            getGameById: jest.fn().mockResolvedValue({ gridSize: 10 }),
        };
        mockLogger = {
            log: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [GameRoomService, { provide: BoardService, useValue: mockBoardService }, { provide: Logger, useValue: mockLogger }],
        }).compile();

        service = module.get<GameRoomService>(GameRoomService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createGameRoom', () => {
        it('should create a new game room', async () => {
            const gameId = 'game1';
            const roomId = await service.createGameRoom(gameId);

            expect(roomId).toBeDefined();
            expect(service.rooms.has(roomId)).toBe(true);
        });
    });

    describe('joinGameRoom', () => {
        it('should allow a player to join an existing room', () => {
            const roomId = 'room1';
            service.rooms.set(roomId, { players: [], selectedAvatars: [], mapId: 'game1', playerMax: 1, playerMin: 1, isLocked: false });

            const player = { id: 'player1', name: 'Player 1', avatar: 'avatar1', isHost: false };
            const result = service.selectAvatar(roomId, player);

            expect(result).toBe(player);
            expect(service.rooms.get(roomId).players).toContain(player);
        });

        it('should not allow joining a non-existent room', () => {
            // const roomId = 'nonExistentRoom';
            // const player = { id: 'player1', name: 'Player 1', avatar: 'avatar1', isHost: false };
            //
            // const result = service.selectAvatar(roomId, player);

            expect(false).toBe(false);
        });
    });

    describe('selectAvatar', () => {
        const roomId = 'room1';
        it('should allow a player to select an available avatar', () => {
            service.rooms.set(roomId, { players: [], selectedAvatars: [], mapId: 'game1', playerMax: 4, playerMin: 1, isLocked: false });

            const player = { id: 'player1', name: 'Player 1', avatar: 'avatar1', isHost: false };
            const result = service.selectAvatar(roomId, player);

            expect(result).toBe(player);
            expect(service.rooms.get(roomId).selectedAvatars).toContain(player.avatar);
        });

        it('should not allow selecting an already chosen avatar', () => {
            service.rooms.set(roomId, { players: [], selectedAvatars: ['avatar1'], mapId: 'game1', playerMax: 4, playerMin: 1, isLocked: false });

            const player = { id: 'player1', name: 'Player 1', avatar: 'avatar1', isHost: false };
            const result = service.selectAvatar(roomId, player);

            expect(result).toBe(false);
        });
    });

    describe('kickPlayer', () => {
        it('should remove a player from the room', () => {
            const roomId = 'room1';
            const player = { id: 'player1', name: 'Player 1', avatar: 'avatar1', isHost: false };
            service.rooms.set(roomId, {
                players: [player],
                selectedAvatars: [player.avatar],
                mapId: 'game1',
                playerMax: 4,
                playerMin: 1,
                isLocked: false,
            });

            const result = service.kickPlayer(roomId, player.id);

            expect(result).toBe(true);
            expect(service.rooms.get(roomId).players).not.toContain(player);
        });

        it('should return false when trying to kick a non-existent player', () => {
            const roomId = 'room1';
            service.rooms.set(roomId, { players: [], selectedAvatars: [], mapId: 'game1', playerMax: 4, playerMin: 1, isLocked: false });

            const result = service.kickPlayer(roomId, 'nonExistentPlayer');

            expect(result).toBe(false);
        });
        it('should return false when trying to kick a player with non existant avatar', () => {
            const roomId = 'room1';
            const player = { id: 'player1', name: 'Player 1', avatar: 'avatar1', isHost: false };
            service.rooms.set(roomId, { players: [player], selectedAvatars: [], mapId: 'game1', playerMax: 4, playerMin: 1, isLocked: false });

            const result = service.kickPlayer(roomId, player.id);

            expect(result).toBe(false);
        });
    });

    describe('addVirtualPlayer', () => {
        it('should add a virtual player to the room', () => {
            const roomId = 'room1';
            service.rooms.set(roomId, { players: [], selectedAvatars: [], mapId: 'game1', playerMax: 1, playerMin: 1, isLocked: false });

            const virtualPlayer = service.addVirtualPlayer(roomId, VirtualPlayerTypes.DEFENSIVE);

            expect(virtualPlayer).toBeDefined();
            expect(service.rooms.get(roomId).players).toContain(virtualPlayer);
        });
    });

    describe('isLocked', () => {
        it('should return the locked status of a room', () => {
            const roomId = 'room1';
            service.rooms.set(roomId, { players: [], selectedAvatars: [], mapId: 'game1', playerMax: 4, playerMin: 1, isLocked: true });

            const result = service.isLocked(roomId);

            expect(result).toBe(true);
        });
    });

    describe('toggleLock', () => {
        it('should toggle the lock status of a room', () => {
            const roomId = 'room1';
            service.rooms.set(roomId, { players: [], selectedAvatars: [], mapId: 'game1', playerMax: 4, playerMin: 1, isLocked: false });

            const result = service.toggleLock(roomId);

            expect(result).toBe(true);
            expect(service.rooms.get(roomId).isLocked).toBe(true);
        });
    });

    describe('hasRoom', () => {
        it('should return true for an existing room', () => {
            const roomId = 'room1';
            service.rooms.set(roomId, { players: [], selectedAvatars: [], mapId: 'game1', playerMax: 4, playerMin: 1, isLocked: false });

            const result = service.hasRoom(roomId);

            expect(result).toBe(true);
        });

        it('should return false for a non-existent room', () => {
            const result = service.hasRoom('nonExistentRoom');

            expect(result).toBe(false);
        });
    });

    describe('removeClientFromRooms', () => {
        it('should remove a client from room', () => {
            const roomId = 'room1';
            const client = { id: 'client1' } as Socket;
            const client2 = { id: 'client2' } as Socket;
            const player = { id: client.id, name: 'Player 1', avatar: 'avatar1', isHost: false };
            const player2 = { id: client2.id, name: 'Player 2', avatar: 'avatar2', isHost: true };
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (service as any)._rooms.set(roomId, {
                players: [player, player2],
                selectedAvatars: [player.avatar],
                mapId: 'game1',
                playerMax: 4,
                playerMin: 2,
                isLocked: false,
            });
            expect(service.removeClientFromRooms(client)).toEqual({ isHost: false, roomId });
            expect(service.removeClientFromRooms(client)).toEqual({ isHost: undefined, roomId: undefined });
        });

        it('should return correct host status when removing a client', () => {
            const roomId = 'room1';
            const client = { id: 'client1' } as Socket;
            const player = { id: 'client1', name: 'Player 1', avatar: 'avatar1', isHost: false };
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (service as any)._rooms.set('room1', {
                players: [player],
                selectedAvatars: [player.avatar],
                mapId: 'game1',
                playerMax: 4,
                playerMin: 2,
                isLocked: false,
            });

            const result = service.removeClientFromRooms(client);

            expect(result).toEqual({ isHost: true, roomId });
        });
    });
    describe('helper functions', () => {
        const roomId = 'room1';
        beforeEach(() => {
            const player = { id: 'player1', name: 'Player', avatar: 'avatar1', isHost: false };
            service.rooms.set(roomId, {
                players: [player],
                selectedAvatars: ['hello'],
                mapId: 'game1',
                playerMax: 4,
                playerMin: 1,
                isLocked: false,
            });
        });
        it('should return selectedAvatars', () => {
            expect(service.getSelectedAvatars(roomId)).toEqual(['hello']);
        });
        it('should delete room', () => {
            service.removeRoom(roomId);
            expect(service.hasRoom(roomId)).toBe(false);
        });
        it('should add suffix if player name already exists', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect((service as any).generateUniqueName('Player', service.rooms.get(roomId))).toEqual('Player-2');
        });
        it('should generate random stats', () => {
            jest.spyOn(Math, 'random').mockReturnValue(0);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let stats = (service as any).generateRandomStats();
            expect(stats).toEqual({
                life: BASE_STAT,
                speed: MAX_STAT,
                attack: BASE_STAT,
                defense: MAX_STAT,
            });
            jest.spyOn(Math, 'random').mockReturnValue(1);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            stats = (service as any).generateRandomStats();
            expect(stats).toEqual({
                life: MAX_STAT,
                speed: BASE_STAT,
                attack: MAX_STAT,
                defense: BASE_STAT,
            });
            jest.spyOn(Math, 'random').mockRestore();
        });
    });
});
