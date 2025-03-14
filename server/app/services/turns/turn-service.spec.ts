import { Test, TestingModule } from '@nestjs/testing';
import { TurnService } from './turn-service';
import { Server } from 'socket.io';
import { ActiveGameEvents } from '@common/gateway-events';
import { Player, RoomData } from '@common/interfaces';
import { mockPlayers, mockRoom, RANDOM_FRACTION1, RANDOM_FRACTION2 } from '@common/constants.spec';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { mock } from 'node:test';

describe('TurnService', () => {
    let turnService: TurnService;
    let server: Server;
    let roomsMap: Map<string, RoomData>;
    const roomId = 'room1';
    let room: RoomData;

    beforeEach(async () => {
        roomsMap = new Map<string, RoomData>();

        const gameRoomServiceMock = {
            rooms: roomsMap,
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [TurnService, { provide: GameRoomService, useValue: gameRoomServiceMock }],
        }).compile();

        turnService = module.get<TurnService>(TurnService);

        server = {
            to: jest.fn().mockReturnThis(),
            emit: jest.fn(),
        } as unknown as Server;

        roomsMap.set(roomId, { ...mockRoom });

        room = roomsMap.get(roomId);
    });

    it('should be defined', () => {
        expect(turnService).toBeDefined();
    });

    describe('findRoomFromClient', () => {
        it('should return roomId if client exists', () => {
            const playerId = mockPlayers[0].id;

            const result = turnService.findRoomFromClient(playerId);

            expect(result).toBe(roomId);
        });

        it('should return undefined if client does not exist', () => {
            const result = turnService.findRoomFromClient('nonExistentPlayer');

            expect(result).toBeUndefined();
        });
    });

    describe('setFirstTurn', () => {
        const originalMathRandom = Math.random;

        afterEach(() => {
            Math.random = originalMathRandom;
        });

        it('should set the first player based on maxSpeed', () => {
            
            room.players = mockPlayers;

            roomsMap.set(roomId, room);

            const result = turnService.setFirstTurn(roomId, mockPlayers);

            expect(result).toBe(mockPlayers[1]);
            expect(room.currentTurn).toBe(mockPlayers[1]);
            expect(room.players[0]).toBe(mockPlayers[1]);
        });

        it('should set the order randomly if stats do not exist', () => {
            const players = [
                { ...mockPlayers[0], stats: undefined },
                { ...mockPlayers[1], stats: undefined },
            ];

            room.players = players;

            roomsMap.set(roomId, room);

            Math.random = () => RANDOM_FRACTION2;

            const result = turnService.setFirstTurn(roomId, players);

            

            expect(room.players[0]).toBe(players[0]);
        });

        it('should be random if speed is equal', () => {

            const players = [
                { ...mockPlayers[0], stats: { ...mockPlayers[0].stats, maxSpeed: 5 } },
                { ...mockPlayers[1], stats: { ...mockPlayers[1].stats, maxSpeed: 5 } },
            ];

            room.players = players;

            roomsMap.set(roomId, room);

            Math.random = () => RANDOM_FRACTION2;

            const result = turnService.setFirstTurn(roomId, players);

            expect(result).toBe(players[0]);
            expect(room.currentTurn).toBe(players[0]);
            expect(room.players[0]).toBe(players[0]);

            Math.random = () => RANDOM_FRACTION1;

            const result2 = turnService.setFirstTurn(roomId, players);

            expect(result2).toBe(players[1]);
            expect(room.currentTurn).toBe(players[1]);
            expect(room.players[0]).toBe(players[1]);
        });

        it('should return undefined if room does not exist', () => {
            const result = turnService.setFirstTurn('nonExistentRoom', mockPlayers);

            expect(result).toBeUndefined();
        });
    });

    describe('nextTurn', () => {
        it('should change the turn to the next player', () => {

            const player1: Player = mockPlayers[0];
            const player2: Player = mockPlayers[1];
            room.players = [player1, player2];
            room.currentTurn = player1;

            roomsMap.set(roomId, room);

            const result = turnService.nextTurn(roomId);

            expect(result).toBe(player2);
            expect(room.currentTurn).toBe(player2);
        });

        it('should loop to the first player if the last player finishes their turn', () => {
            const roomId = 'room1';
            const room: RoomData = { ...mockRoom };
            room.players = [mockPlayers[0], mockPlayers[1]];
            room.currentTurn = mockPlayers[1];

            roomsMap.set(roomId, room);

            const result = turnService.nextTurn(roomId);

            expect(result).toBe(mockPlayers[0]);
            expect(room.currentTurn).toBe(mockPlayers[0]);
        });

        it('should return undefined if room does not exist', () => {
            const result = turnService.nextTurn('nonExistentRoom');

            expect(result).toBeUndefined();
        });

        it('should return undefined if no current turn is set', () => {

            room.players = [...mockPlayers];
            room.currentTurn = null;

            roomsMap.set(roomId, room);

            const result = turnService.nextTurn(roomId);

            expect(result).toBeUndefined();
        });
    });

    describe('handlePlayerQuit', () => {
        it('should remove player from the room and emit events', () => {

            room.players = mockPlayers;
            room.currentTurn = mockPlayers[0];

            roomsMap.set(roomId, room);

            const result = turnService.handlePlayerQuit(roomId, mockPlayers[2].id, server);

            expect(result).toBe(true);
            expect(room.players.length).toBe(2);
            expect(room.players[0]).toBe(mockPlayers[0]);
            expect(server.to).toHaveBeenCalledWith(roomId);
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.TurnUpdate, { player: room.currentTurn });
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.PlayerDisconnect, { playerId: mockPlayers[2].id });
        });

        it('should return false if the roomId does not exist', () => {
            roomsMap.delete('room1');
            const result = turnService.handlePlayerQuit('room1', mockPlayers[0].id, server);
            expect(result).toBe(false);
        });

        it('should delete the room and emit NoMorePlayers if only 1 player remains', () => {

            room.players = [mockPlayers[0], mockPlayers[1]];
            room.currentTurn = mockPlayers[0];

            roomsMap.set(roomId, room);

            turnService.handlePlayerQuit(roomId, mockPlayers[1].id, server);

            expect(roomsMap.has(roomId)).toBeFalsy();
            expect(server.to).toHaveBeenCalledWith(roomId);
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.NoMorePlayers, {
                player: mockPlayers[0],
            });
        });

        it('should not trigger next turn if the currentTurn id does not exist', () => {
            room.players = mockPlayers;
            room.currentTurn = undefined;

            roomsMap.set(roomId, room);

            const nextTurnSpy = jest.spyOn(turnService, 'nextTurn');

            turnService.handlePlayerQuit(roomId, mockPlayers[0].id, server);

            expect(nextTurnSpy).not.toHaveBeenCalled();
        });

        it('should trigger next turn if the quitting player was the current player', () => {
        
            room.players = mockPlayers;
            room.currentTurn = mockPlayers[0];

            roomsMap.set(roomId, room);

            const nextTurnSpy = jest.spyOn(turnService, 'nextTurn');

            turnService.handlePlayerQuit(roomId, mockPlayers[0].id, server);

            expect(nextTurnSpy).toHaveBeenCalledWith(roomId);
            expect(server.to).toHaveBeenCalledWith(roomId);
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.TurnUpdate, { player: room.currentTurn });
        });



        it('should trigger next turn if the quitting player was the current player', () => {
        
            room.players = mockPlayers;
            room.currentTurn = mockPlayers[0];

            roomsMap.set(roomId, room);

            const nextTurnSpy = jest.spyOn(turnService, 'nextTurn');

            turnService.handlePlayerQuit(roomId, mockPlayers[0].id, server);

            expect(nextTurnSpy).toHaveBeenCalledWith(roomId);
            expect(server.to).toHaveBeenCalledWith(roomId);
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.TurnUpdate, { player: room.currentTurn });
        });


        it('should do nothing if room does not exist', () => {
            turnService.handlePlayerQuit('nonExistentRoom', mockPlayers[0].id, server);

            expect(server.to).not.toHaveBeenCalled();
            expect(server.emit).not.toHaveBeenCalled();
        });
    });
});
