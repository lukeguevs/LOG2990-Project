import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CombatService } from '@app/services/combat/combat.service';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { MOCK_PLAYERS } from '@common/constants.spec';
import { Player } from '@common/interfaces';
import { Subject } from 'rxjs';
import { PlayerListComponent } from './player-list.component';

describe('PlayerListComponent', () => {
    let component: PlayerListComponent;
    let fixture: ComponentFixture<PlayerListComponent>;
    let mockTurnService: jasmine.SpyObj<TurnService>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;
    let combatWinnerSubject: Subject<string | undefined>;

    let currentTurnSubject: Subject<Player | undefined>;
    let playersSubject: Subject<Player[]>;
    let quittingPlayerIdSubject: Subject<string | undefined>;
    let mockCombatService: jasmine.SpyObj<CombatService>;

    beforeEach(() => {
        currentTurnSubject = new Subject<Player | undefined>();
        playersSubject = new Subject<Player[]>();
        quittingPlayerIdSubject = new Subject<string | undefined>();
        combatWinnerSubject = new Subject<string | undefined>();
        mockCombatService = jasmine.createSpyObj('CombatService', ['getCombatWinner']);
        mockCombatService.getCombatWinner.and.returnValue(combatWinnerSubject.asObservable());

        mockTurnService = jasmine.createSpyObj('TurnService', ['getCurrentTurn', 'getQuittingPlayerId']);
        mockPlayerService = jasmine.createSpyObj('PlayerService', ['getPlayers']);

        mockTurnService.getCurrentTurn.and.returnValue(currentTurnSubject.asObservable());
        mockPlayerService.getPlayers.and.returnValue(playersSubject.asObservable());
        mockTurnService.getQuittingPlayerId.and.returnValue(quittingPlayerIdSubject.asObservable());

        TestBed.configureTestingModule({
            imports: [PlayerListComponent],
            providers: [
                { provide: TurnService, useValue: mockTurnService },
                { provide: PlayerService, useValue: mockPlayerService },
                { provide: CombatService, useValue: mockCombatService },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayerListComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        component.ngOnDestroy();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize players on first emission from playerService', () => {
        playersSubject.next(MOCK_PLAYERS);

        expect(component.staticPlayers).toEqual(MOCK_PLAYERS);
    });

    it('should not update players after initial load', () => {
        playersSubject.next(MOCK_PLAYERS);
        playersSubject.next([{ id: 'new-player', name: 'New Player', victories: 0, isHost: false }]);

        expect(component.staticPlayers).toEqual(MOCK_PLAYERS);
    });

    it('should update the current turn when getCurrentTurn emits', () => {
        currentTurnSubject.next(MOCK_PLAYERS[0]);

        expect(component.currentTurn).toEqual(MOCK_PLAYERS[0]);
    });

    it('should add a player to disconnectedPlayers when quittingPlayerId is emitted', () => {
        playersSubject.next(MOCK_PLAYERS);

        quittingPlayerIdSubject.next(MOCK_PLAYERS[0].id);

        expect(component.disconnectedPlayers).toContain(MOCK_PLAYERS[0]);
    });

    it('should not add player to disconnectedPlayers if playerId is not in players list', () => {
        playersSubject.next(MOCK_PLAYERS);

        quittingPlayerIdSubject.next('invalid-id');

        expect(component.disconnectedPlayers.length).toBe(0);
    });

    it('should return true from isPlayerDisconnected if player is disconnected', () => {
        component.staticPlayers = MOCK_PLAYERS;
        component.disconnectedPlayers = [MOCK_PLAYERS[0]];

        expect(component.isPlayerDisconnected(MOCK_PLAYERS[0].id)).toBeTrue();
    });

    it('should return false from isPlayerDisconnected if player is not disconnected', () => {
        component.disconnectedPlayers = [MOCK_PLAYERS[0]];

        expect(component.isPlayerDisconnected(MOCK_PLAYERS[1].id)).toBeFalse();
    });

    it('should unsubscribe from all subscriptions on ngOnDestroy', () => {
        const unsubscribeSpy = spyOn(component.subscription, 'unsubscribe');
        component.ngOnDestroy();
        expect(unsubscribeSpy).toHaveBeenCalled();
    });

    it('should not update players if players list is empty', () => {
        expect(component.staticPlayers.length).toBe(0);

        playersSubject.next(MOCK_PLAYERS);
        expect(component.staticPlayers).toEqual(MOCK_PLAYERS);

        const newPlayers = [{ id: 'new-id', name: 'New Player', victories: 0, isHost: false }];
        playersSubject.next(newPlayers);

        expect(component.staticPlayers).toEqual(MOCK_PLAYERS);
    });

    it('should increment victories when combat winner is announced', () => {
        
        const player = { id: 'player2', name: 'Player 2', victories: undefined, isHost: false };
        component.staticPlayers = [player];
        combatWinnerSubject.next('player2');
    
        expect(component.staticPlayers[0].victories).toBe(1);
    
        player.victories = undefined;
    
        combatWinnerSubject.next('player2');
    
        expect(component.staticPlayers[0].victories).toBe(1);
    });
});
