import { TestBed } from '@angular/core/testing';
import { TurnService } from './turn-service';
import { SocketService } from '@app/services/socket/socket.service';
import { PlayerService } from '@app/services/player/player.service';
import { AlertService } from '@app/services/alert/alert.service';
import { TimeService } from '@app/services/time/time.service';
import { ActiveGameEvents, TimerEvents } from '@common/gateway-events';
import { Player } from '@common/interfaces';
import { mockPlayers } from '@common/constants.spec';
import { of } from 'rxjs';

describe('TurnService', () => {
    let turnService: TurnService;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;
    let mockAlertService: jasmine.SpyObj<AlertService>;
    let mockTimeService: jasmine.SpyObj<TimeService>;

    const mockPlayer: Player = mockPlayers[0];
    const mockRoomId = 'room1';

    const setupMocks = () => {
        mockSocketService = jasmine.createSpyObj('SocketService', ['on', 'sendMessage']);
        mockPlayerService = jasmine.createSpyObj('PlayerService', [], {
            player: mockPlayer,
            roomId: mockRoomId,
        });
        mockAlertService = jasmine.createSpyObj('AlertService', ['alert', 'notify']);
        mockTimeService = jasmine.createSpyObj('TimeService', ['resetTimer', 'getTimeObservable']);
        mockTimeService.getTimeObservable.and.returnValue(of(0));
    };

    const setupService = () => {
        TestBed.configureTestingModule({
            providers: [
                TurnService,
                { provide: SocketService, useValue: mockSocketService },
                { provide: PlayerService, useValue: mockPlayerService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: TimeService, useValue: mockTimeService },
            ],
        });
        turnService = TestBed.inject(TurnService);
    };

    const triggerTurnUpdate = (player: Player) => {
        const handler = mockSocketService.on.calls.allArgs().find((args) => args[0] === ActiveGameEvents.TurnUpdate)?.[1];
        if (handler) handler({ player });
    };

    const triggerPlayerDisconnect = (players: Player[]) => {
        const handler = mockSocketService.on.calls.allArgs().find((args) => args[0] === ActiveGameEvents.PlayerDisconnect)?.[1];
        if (handler) handler({ remainingPlayers: players });
    };

    const triggerTimerEnd = (payload: unknown) => {
        const handler = mockSocketService.on.calls.allArgs().find((args) => args[0] === TimerEvents.TimerEnd)?.[1];
        if (handler) handler(payload);
    };

    beforeEach(() => {
        setupMocks();
        setupService();
        turnService['currentTurn$'].next(mockPlayers[0]);
    });

    it('should initially have blockPlaying as false', (done) => {
        turnService.blockPlaying.subscribe((blockPlaying) => {
            expect(blockPlaying).toBe(false);
            done();
        });
    });

    it('should create the TurnService and setup listeners', () => {
        expect(turnService).toBeTruthy();
        expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.TurnUpdate, jasmine.any(Function));
        expect(mockSocketService.on).toHaveBeenCalledWith(TimerEvents.TimerEnd, jasmine.any(Function));
    });

    it('should update the current turn when a TurnUpdate event is received', () => {
        triggerTurnUpdate(mockPlayers[0]);

        turnService.getCurrentTurn().subscribe((currentTurn) => {
            expect(currentTurn).toEqual(mockPlayers[0]);
        });
    });


    it("should send NextTurn event when nextTurn is called and it is the player's turn", () => {
        turnService.nextTurn();
        expect(mockSocketService.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.NextTurn, { roomId: mockRoomId });
    });

    it("should not send NextTurn event if it is not the current player's turn", () => {
        turnService['currentTurn$'].next(mockPlayers[1]);

        turnService.nextTurn();
        expect(mockSocketService.sendMessage).not.toHaveBeenCalled();
    });

    it("should call nextTurn when TimerEnd event with turnEnd=true is received and it is player's turn", () => {
        triggerTimerEnd({ turnEnd: true });
        expect(mockSocketService.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.NextTurn, { roomId: mockRoomId });
    });

    it("should not call nextTurn if it is not the current player's turn when TimerEnd is received", () => {
        turnService['currentTurn$'].next(mockPlayers[1]);

        triggerTimerEnd({ turnEnd: true });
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

    it('should return the player from the player service', () => {
        expect(turnService.getPlayer()).toEqual(mockPlayer);
    });

    it('should return blockPlaying$ observable', () => {
        expect(turnService['blockPlaying$']).toBeTruthy();
    });

    it('should change remainingPlayers$ when PlayerDisconnect event is received', (done) => {
        const players = [mockPlayers[1], mockPlayers[2]];
        triggerPlayerDisconnect(players);

        turnService.getRemainingPlayers().subscribe((remainingPlayers) => {
            expect(remainingPlayers).toEqual(players);
            done();
        });
    });

});
