import { TestBed } from '@angular/core/testing';
import { TurnService } from './turn-service';
import { SocketService } from '@app/services/socket/socket.service';
import { PlayerService } from '@app/services/player/player.service';
import { AlertService } from '@app/services/alert/alert.service';
import { ActiveGameEvents, TimerEvents } from '@common/gateway-events';
import { Player } from '@common/interfaces';
import { mockPlayers } from '@common/constants.spec';

describe('TurnService', () => {
    let turnService: TurnService;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;
    let mockAlertService: jasmine.SpyObj<AlertService>;

    const mockPlayer: Player = mockPlayers[0];
    const mockRoomId = 'room1';

    beforeEach(() => {
        mockSocketService = {
            on: jasmine.createSpy(),
            sendMessage: jasmine.createSpy(),
        } as jasmine.SpyObj<SocketService>;

        mockPlayerService = {
            player: mockPlayer,
            roomId: mockRoomId,
        } as jasmine.SpyObj<PlayerService>;

        mockAlertService = {
            alert: jasmine.createSpy(),
        } as jasmine.SpyObj<AlertService>;

        TestBed.configureTestingModule({
            providers: [
                TurnService,
                { provide: SocketService, useValue: mockSocketService },
                { provide: PlayerService, useValue: mockPlayerService },
                { provide: AlertService, useValue: mockAlertService },
            ],
        });

        turnService = TestBed.inject(TurnService);
        turnService['currentTurn$'].next(mockPlayers[0]);
    });

    it('should create the TurnService and setup listeners', () => {
        expect(turnService).toBeTruthy();
        expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.TurnUpdate, jasmine.any(Function));
        expect(mockSocketService.on).toHaveBeenCalledWith(TimerEvents.TimerEnd, jasmine.any(Function));
    });

    it('should update the current turn when a TurnUpdate event is received', () => {
        const newPlayer: Player = mockPlayers[0];
        const turnUpdateData = { player: newPlayer };

        mockSocketService.on.calls.mostRecent().args[1](turnUpdateData);

        turnService.getCurrentTurn().subscribe((currentTurn) => {
            expect(currentTurn).toEqual(newPlayer);
        });
    });

    it('should send NextTurn event when nextTurn is called', () => {
        const roomId = 'room1';
        mockPlayerService.roomId = roomId;
        mockPlayerService.player = mockPlayer;

        turnService.nextTurn();

        expect(mockSocketService.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.NextTurn, { roomId });
    });

    it("should not send NextTurn event if it is not the current player's turn", () => {
        const roomId = 'room1';
        mockPlayerService.roomId = roomId;
        mockPlayerService.player = mockPlayers[2];

        turnService['currentTurn$'].next(mockPlayers[0]);

        turnService.nextTurn();

        expect(mockSocketService.sendMessage).not.toHaveBeenCalled();
    });

    it('should show an alert and call nextTurn when TimerEnd event is received', () => {
        const timerEndPayload = { message: 'Time is up!' };

        mockSocketService.on.calls.mostRecent().args[1](timerEndPayload);

        expect(mockAlertService.alert).toHaveBeenCalledWith(timerEndPayload.message);
        expect(mockSocketService.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.NextTurn, { roomId: mockRoomId });
    });

    it("should not show an alert or call nextTurn if it is not the current player's turn when TimerEnd is received", () => {
        const timerEndPayload = { message: 'Time is up!' };

        turnService['currentTurn$'].next(mockPlayers[1]);

        mockSocketService.on.calls.mostRecent().args[1](timerEndPayload);

        expect(mockAlertService.alert).not.toHaveBeenCalled();
        expect(mockSocketService.sendMessage).not.toHaveBeenCalled();
    });

    it('should return the current turn correctly with getCurrentTurn()', (done) => {
        const newPlayer: Player = mockPlayers[1];
        turnService['currentTurn$'].next(newPlayer);

        turnService.getCurrentTurn().subscribe((player) => {
            expect(player).toEqual(newPlayer);
            done();
        });
    });

    it("should correctly check if it's the current player's turn", () => {
        expect(turnService.isMyTurn()).toBe(true);

        turnService['currentTurn$'].next(mockPlayers[2]);

        expect(turnService.isMyTurn()).toBe(false);
    });
});
