import { Test, TestingModule } from '@nestjs/testing';
import { TurnService } from './turn-service';
import { TimerService } from '@app/services/time/time.service';
import { Server } from 'socket.io';
import { ActiveGameEvents } from '@common/gateway-events';
import { Player, RoomData } from '@common/interfaces';
import { mockPlayers, mockRoom } from '@common/constants.spec';

describe('TurnService', () => {
    let turnService: TurnService;
    let timerService: TimerService;
    let server: Server;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TurnService,
                {
                    provide: TimerService,
                    useValue: {
                        resetTimer: jest.fn(),
                    },
                },
            ],
        }).compile();

        turnService = module.get<TurnService>(TurnService);
        timerService = module.get<TimerService>(TimerService);

        // Mock server object
        server = {
            to: jest.fn().mockReturnThis(),
            emit: jest.fn(),
        } as unknown as Server;
    });

    it('should be defined', () => {
        expect(turnService).toBeDefined();
    });

    describe('findRoomFromClient', () => {
        it('should return roomId if client exists', () => {
            const roomId = 'room1';
            const playerId = mockPlayers[0].id;
            const room: RoomData = mockRoom; // Use mockRoom here

            turnService.rooms.set(roomId, room);

            const result = turnService.findRoomFromClient(playerId);

            expect(result).toBe(roomId);
        });

        it('should return null if client does not exist', () => {
            const result = turnService.findRoomFromClient('nonExistentPlayer');

            expect(result).toBeNull();
        });
    });

    describe('setFirstTurn', () => {
        it('should set the first player as the current turn', () => {
            const roomId = 'room1';
            const player: Player = mockPlayers[0]; // Using mockPlayers
            const room: RoomData = mockRoom; // Using mockRoom

            turnService.rooms.set(roomId, room);

            turnService.setFirstTurn(roomId, player);

            expect(room.currentTurn).toBe(player);
        });
    });

    describe('getCurrentTurn', () => {
        it('should return the current turn player', () => {
            const roomId = 'room1';
            const room: RoomData = mockRoom; // Using mockRoom
            room.currentTurn = mockPlayers[0];

            turnService.rooms.set(roomId, room);

            const result = turnService.getCurrentTurn(roomId);

            expect(result).toBe(mockPlayers[0]);
        });

        it('should return null if no current turn', () => {
            const roomId = 'room1';
            const room: RoomData = mockRoom; // Using mockRoom
            room.currentTurn = null;

            turnService.rooms.set(roomId, room);

            const result = turnService.getCurrentTurn(roomId);

            expect(result).toBeNull();
        });
    });

    describe('nextTurn', () => {
        it('should change the turn to the next player', () => {
            const roomId = 'room1';
            const room: RoomData = mockRoom; // Using mockRoom
            const player1: Player = mockPlayers[0];
            const player2: Player = mockPlayers[1];
            room.players = [player1, player2];
            room.currentTurn = player1;

            turnService.rooms.set(roomId, room);

            turnService.nextTurn(roomId, server);

            expect(room.currentTurn).toBe(player2);
            expect(timerService.resetTimer).toHaveBeenCalled();
        });

        it('should loop to the first player if the last player finishes their turn', () => {
            const roomId = 'room1';
            const room: RoomData = mockRoom;
            const player1: Player = mockPlayers[0];
            const player2: Player = mockPlayers[1];
            room.players = [player1, player2];
            room.currentTurn = player2;

            turnService.rooms.set(roomId, room);

            turnService.nextTurn(roomId, server);

            expect(room.currentTurn).toBe(player1);
        });
    });

    describe('handlePlayerQuit', () => {
        it('should remove player from the room and notify the other players if there are enough players', () => {
            const roomId = 'room1';
            const room: RoomData = mockRoom;
            room.players = [mockPlayers[0], mockPlayers[1], mockPlayers[2]];
            room.currentTurn = mockPlayers[0];
        
            turnService.rooms.set(roomId, room);
        
            turnService.handlePlayerQuit(roomId, mockPlayers[1].id, server);
        
            expect(room.players.length).toBe(2);
            expect(room.players[0]).toBe(mockPlayers[0]);
            expect(room.players[1]).toBe(mockPlayers[2]);
        
            expect(server.to).toHaveBeenCalledWith(roomId);
        

            expect(server.emit).toHaveBeenCalledWith(
                ActiveGameEvents.TurnUpdate, 
                { player: room.currentTurn }
            );
        });

        it('should delete the room if there is only 1 player left', () => {
            const roomId = 'room1';
            const room: RoomData = mockRoom;
            room.players = [mockPlayers[0]];
            room.currentTurn = mockPlayers[0];

            turnService.rooms.set(roomId, room);

            turnService.handlePlayerQuit(roomId, mockPlayers[0].id, server);

            expect(turnService.rooms.size).toBe(0);
        });

        it('should trigger next turn if the quitting player was the current player', () => {
            const roomId = 'room1';
            const room: RoomData = mockRoom;
            room.players = [mockPlayers[0], mockPlayers[1], mockPlayers[2]];
            room.currentTurn = mockPlayers[0];
        
            turnService.rooms.set(roomId, room);
        
            turnService.handlePlayerQuit(roomId, mockPlayers[0].id, server);
        
            expect(room.currentTurn).toBe(mockPlayers[1]);
        
            expect(server.to).toHaveBeenCalledWith(roomId);
            
            expect(server.emit).toHaveBeenCalledWith(
                ActiveGameEvents.TurnUpdate,
                { player: room.currentTurn }
            );
        });

        it('should notify that the game is over if there are no players left', () => {
            const roomId = 'room1';
            const room: RoomData = mockRoom; // Using mockRoom
            room.players = [mockPlayers[0]];
            room.currentTurn = mockPlayers[0];

            turnService.rooms.set(roomId, room);

            turnService.handlePlayerQuit(roomId, mockPlayers[0].id, server);

            expect(server.to).toHaveBeenCalledWith(roomId);
            expect(server.emit).toHaveBeenCalledWith(ActiveGameEvents.NoMorePlayers, {
                message: "Jeu terminé, il n'y a pas assez de joueurs connectés.",
            });
        });
    });
});
