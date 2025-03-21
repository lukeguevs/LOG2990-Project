import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { SocketService } from '@app/services/socket/socket.service';
import { AlertService } from '@app/services/alert/alert.service';
import { GameOverService } from '@app/services/game-over/game-over-service';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatResults } from '@common/enums';
import { CombatUpdate, Player } from '@common/interfaces';
import { MOCK_PLAYERS } from '@common/constants.spec';
import { TurnService } from '@app/services/turn/turn-service';
import { provideHttpClient } from '@angular/common/http';

describe('GameOverService', () => {
    let service: GameOverService;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockAlertService: jasmine.SpyObj<AlertService>;
    let mockTurnService: jasmine.SpyObj<TurnService>;
    let gameOverSubject: BehaviorSubject<ActiveGameEvents | undefined>;
    let winnerSubject: BehaviorSubject<Player | undefined>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let socketEventSubject: Subject<any>;

    const MOCK_PLAYER: Player = { id: 'player1', name: 'Player 1', victories: 3, isHost: false, position: { x: 0, y: 0 } };

    beforeEach(() => {
        gameOverSubject = new BehaviorSubject<ActiveGameEvents | undefined>(undefined);
        winnerSubject = new BehaviorSubject<Player | undefined>(undefined);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        socketEventSubject = new Subject<any>();

        mockTurnService = jasmine.createSpyObj('TurnService', ['removeListeners', 'freezeTurn', 'ngOnDestroy']);
        mockSocketService = jasmine.createSpyObj('SocketService', ['on', 'disconnect', 'off']);
        mockAlertService = jasmine.createSpyObj('AlertService', ['alert', 'announceWinner']);

        mockSocketService.on.and.callFake((event, callback) => socketEventSubject.subscribe(callback));

        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                GameOverService,
                { provide: SocketService, useValue: mockSocketService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: TurnService, useValue: mockTurnService },
            ],
        });

        service = TestBed.inject(GameOverService);
        service['_winnerSubject'].next(MOCK_PLAYERS[0]);
        service['_gameOverSubject'].next(ActiveGameEvents.NoMorePlayers);
    });

    afterEach(() => {
        gameOverSubject.complete();
        winnerSubject.complete();
        socketEventSubject.complete();
    });

    it('should create the service', () => {
        expect(service).toBeTruthy();
    });

    it('should initialize socket listeners for game over events', () => {
        service.init();
        expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.NoMorePlayers, jasmine.any(Function));
        expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.CombatUpdate, jasmine.any(Function));
    });

    it('should return game over status from observable', (done) => {
        service.getGameOverStatus().subscribe((status) => {
            expect(status).toBe(ActiveGameEvents.NoMorePlayers);
            done();
        });

        gameOverSubject.next(ActiveGameEvents.NoMorePlayers);
    });

    it('should turn off listeners for game over events', () => {
        service.turnOffListeners();
        expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.CombatUpdate);
        expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.NoMorePlayers);
    });

    it('should return winner from observable', (done) => {
        service.getWinner().subscribe((winner) => {
            expect(winner).toEqual(MOCK_PLAYERS[0]);
            done();
        });

        winnerSubject.next(MOCK_PLAYER);
    });

    it('should handle "NoMorePlayers" event', fakeAsync(() => {
        socketEventSubject.next({ player: MOCK_PLAYERS[0] });

        gameOverSubject.next(ActiveGameEvents.NoMorePlayers);
        service.handleGameOver(ActiveGameEvents.NoMorePlayers, undefined, MOCK_PLAYERS[0]);

        expect(mockSocketService.disconnect).toHaveBeenCalled();
        tick(1);

        expect(mockAlertService.alert).toHaveBeenCalledWith('Vous avez été déconnecté, vous étiez le dernier joueur!');
    }));

    it('should handle "GameOver" event and announce winner', fakeAsync(() => {
        MOCK_PLAYERS[0].victories = 3;
        service.handleGameOver(ActiveGameEvents.CombatUpdate, MOCK_PLAYERS[0], MOCK_PLAYERS[0]);

        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        tick(8000);

        expect(mockAlertService.announceWinner).toHaveBeenCalledWith('VOUS AVEZ GAGNÉ!!!');
        expect(mockSocketService.disconnect).toHaveBeenCalled();
    }));

    it('should announce winner with other player winning', fakeAsync(() => {
        service.handleGameOver(ActiveGameEvents.CombatUpdate, MOCK_PLAYERS[1], MOCK_PLAYERS[0]);

        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        tick(8000);

        expect(mockAlertService.announceWinner).toHaveBeenCalledWith('Partie terminée, le gagnant est: Player 2!');
        expect(mockSocketService.disconnect).toHaveBeenCalled();
    }));

    it('should handle "NoMorePlayers" event and update state', () => {
        service.init();

        socketEventSubject.next({ player: MOCK_PLAYER });

        service.getGameOverStatus().subscribe((status) => {
            expect(status).toBe(ActiveGameEvents.NoMorePlayers);
        });
    });

    it('should not process game over if _isVictory is true', () => {
        service['_isVictory'] = true;

        service.handleGameOver(ActiveGameEvents.NoMorePlayers, undefined, MOCK_PLAYER);

        expect(mockSocketService.disconnect).not.toHaveBeenCalled();
        expect(mockAlertService.alert).not.toHaveBeenCalled();
    });

    it('should handle socket events and update state correctly', () => {
        service.init();

        const combatUpdateData: CombatUpdate = {
            message: CombatResults.ATTACK_DEFEATED,
            gameState: {
                players: [MOCK_PLAYERS[0]],
            },
            roomId: 'room1',
        };

        socketEventSubject.next(combatUpdateData);

        service.getGameOverStatus().subscribe((status) => {
            expect(status).toBe(ActiveGameEvents.CombatUpdate);
        });

        service.getWinner().subscribe((winner) => {
            expect(winner).toEqual(MOCK_PLAYERS[0]);
        });
    });

    it('should reset game over state', fakeAsync(() => {
        MOCK_PLAYERS[0].victories = 3;

        service.handleGameOver(ActiveGameEvents.CombatUpdate, MOCK_PLAYERS[0], MOCK_PLAYERS[0]);

        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        tick(8000);

        expect(mockSocketService.disconnect).toHaveBeenCalled();

        service.getGameOverStatus().subscribe((status) => {
            expect(status).toBeUndefined();
        });

        service.getWinner().subscribe((winner) => {
            expect(winner).toBeUndefined();
        });
    }));
});
