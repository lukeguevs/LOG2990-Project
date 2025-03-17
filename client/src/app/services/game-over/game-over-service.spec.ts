import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { SocketService } from '@app/services/socket/socket.service';
import { AlertService } from '@app/services/alert/alert.service';
import { GameOverService } from '@app/services/game-over/game-over-service'
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatResults } from '@common/enums';
import { CombatUpdate, Player } from '@common/interfaces';
import { MatSnackBarDismiss, MatSnackBarRef, TextOnlySnackBar } from '@angular/material/snack-bar';
import { MOCK_PLAYERS } from '@common/constants.spec';

describe('GameOverService', () => {
    let service: GameOverService;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockAlertService: jasmine.SpyObj<AlertService>;
    let gameOverSubject: BehaviorSubject<ActiveGameEvents | undefined>;
    let winnerSubject: BehaviorSubject<Player | undefined>;
    let socketEventSubject: Subject<any>;

    const MOCK_PLAYER: Player = { id: 'player1', name: 'Player 1', victories: 3, isHost: false, position: { x: 0, y: 0 } };

    beforeEach(() => {
        gameOverSubject = new BehaviorSubject<ActiveGameEvents | undefined>(undefined);
        winnerSubject = new BehaviorSubject<Player | undefined>(undefined);
        socketEventSubject = new Subject<any>();

        mockSocketService = jasmine.createSpyObj('SocketService', ['on', 'disconnect']);
        mockAlertService = jasmine.createSpyObj('AlertService', ['alert', 'announceWinner']);

        mockSocketService.on.and.callFake((event, callback) => socketEventSubject.subscribe(callback));

        TestBed.configureTestingModule({
            providers: [
                GameOverService,
                { provide: SocketService, useValue: mockSocketService },
                { provide: AlertService, useValue: mockAlertService },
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

    it('should return game over status from observable', (done) => {
        service.getGameOverStatus().subscribe((status) => {
            expect(status).toBe(ActiveGameEvents.NoMorePlayers);
            done();
        });

        gameOverSubject.next(ActiveGameEvents.NoMorePlayers);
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

    it('should handle "GameOver" event and announce winner', () => {
        const mockSnackbarRef = jasmine.createSpyObj<MatSnackBarRef<TextOnlySnackBar>>('MatSnackBarRef', ['afterDismissed']);
        const mockDismiss: MatSnackBarDismiss = { dismissedByAction: false };
        mockSnackbarRef.afterDismissed.and.returnValue(of(mockDismiss));
        mockAlertService.announceWinner.and.returnValue(mockSnackbarRef);

        service.handleGameOver(ActiveGameEvents.GameOver, MOCK_PLAYERS[0], MOCK_PLAYERS[0]);

        expect(mockAlertService.announceWinner).toHaveBeenCalledWith('VOUS AVEZ GAGNÉ!!!');
        expect(mockSocketService.disconnect).toHaveBeenCalled();
    });

    it('should announce winner with other player winning', () => {
        const otherPlayer: Player = { id: 'player2', name: 'Player 2', victories: 3, isHost: false, position: { x: 0, y: 0 } };
        const mockSnackbarRef = jasmine.createSpyObj<MatSnackBarRef<TextOnlySnackBar>>('MatSnackBarRef', ['afterDismissed']);
        const mockDismiss: MatSnackBarDismiss = { dismissedByAction: false };
        mockSnackbarRef.afterDismissed.and.returnValue(of(mockDismiss));
        mockAlertService.announceWinner.and.returnValue(mockSnackbarRef);

        service.handleGameOver(ActiveGameEvents.GameOver, otherPlayer, MOCK_PLAYERS[0]);

        expect(mockAlertService.announceWinner).toHaveBeenCalledWith('Partie terminée, le gagnant est: Player 2!');
        expect(mockSocketService.disconnect).toHaveBeenCalled();
    });

    it('should handle socket events and update state correctly', () => {
        const combatUpdate: CombatUpdate = {
            message: CombatResults.ATTACK_DEFEATED,
            gameState: { players: [MOCK_PLAYER] },
            roomId: 'room1',
        };

        socketEventSubject.next(combatUpdate);

        service.getWinner().subscribe((winner) => {
            expect(winner).toEqual(MOCK_PLAYER);
        });
    });

    it('should reset game over state', fakeAsync(() => {
        const mockSnackbarRef = jasmine.createSpyObj<MatSnackBarRef<TextOnlySnackBar>>('MatSnackBarRef', ['afterDismissed']);
        mockSnackbarRef.afterDismissed.and.returnValue(of({ dismissedByAction: true }));
        mockAlertService.announceWinner.and.returnValue(mockSnackbarRef);
    
        service.handleGameOver(ActiveGameEvents.GameOver, MOCK_PLAYER, MOCK_PLAYERS[0]);
    
        expect(mockSocketService.disconnect).toHaveBeenCalled();
    
        tick();
    
        service.getGameOverStatus().subscribe((status) => {
            expect(status).toBeUndefined();
        });
    
        service.getWinner().subscribe((winner) => {
            expect(winner).toBeUndefined();
        });
    }));
});
