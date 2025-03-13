import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { PlayerListComponent } from './player-list.component';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { Player } from '@common/interfaces';
import { mockPlayers } from '@common/constants.spec';

describe('PlayerListComponent', () => {
    let component: PlayerListComponent;
    let fixture: ComponentFixture<PlayerListComponent>;
    let mockTurnService: jasmine.SpyObj<TurnService>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;

    let currentTurnSubject: Subject<Player | undefined>;
    let playersSubject: Subject<Player[]>;
    let quittingPlayerIdSubject: Subject<string | undefined>;

    beforeEach(() => {
        currentTurnSubject = new Subject<Player | undefined>();
        playersSubject = new Subject<Player[]>();
        quittingPlayerIdSubject = new Subject<string | undefined>();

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
        playersSubject.next(mockPlayers);

        expect(component.players).toEqual(mockPlayers);
    });

    it('should not update players after initial load', () => {
        playersSubject.next(mockPlayers);
        playersSubject.next([{ id: 'new-player', name: 'New Player', victories: 0, isHost: false }]);

        expect(component.players).toEqual(mockPlayers);
    });

    it('should update the current turn when getCurrentTurn emits', () => {
        currentTurnSubject.next(mockPlayers[0]);

        expect(component.currentTurn).toEqual(mockPlayers[0]);
    });

    it('should add a player to disconnectedPlayers when quittingPlayerId is emitted', () => {
        playersSubject.next(mockPlayers);

        quittingPlayerIdSubject.next(mockPlayers[0].id);

        expect(component.disconnectedPlayers).toContain(mockPlayers[0]);
    });

    it('should not add player to disconnectedPlayers if playerId is not in players list', () => {
        playersSubject.next(mockPlayers);

        quittingPlayerIdSubject.next('invalid-id');

        expect(component.disconnectedPlayers.length).toBe(0);
    });

    it('should return true from isPlayerDisconnected if player is disconnected', () => {
        component.players = mockPlayers;
        component.disconnectedPlayers = [mockPlayers[0]];

        expect(component.isPlayerDisconnected(mockPlayers[0].id)).toBeTrue();
    });

    it('should return false from isPlayerDisconnected if player is not disconnected', () => {
        component.disconnectedPlayers = [mockPlayers[0]];

        expect(component.isPlayerDisconnected(mockPlayers[1].id)).toBeFalse();
    });

    it('should unsubscribe from all subscriptions on ngOnDestroy', () => {
        const unsubscribeSpy = spyOn(component.subscription, 'unsubscribe');
        component.ngOnDestroy();
        expect(unsubscribeSpy).toHaveBeenCalled();
    });

    it('should not update players if players list is empty', () => {
        expect(component.players.length).toBe(0);


        playersSubject.next(mockPlayers);
        expect(component.players).toEqual(mockPlayers);

        const newPlayers = [{ id: 'new-id', name: 'New Player', victories: 0, isHost: false }];
        playersSubject.next(newPlayers);

        expect(component.players).toEqual(mockPlayers);
    });
});
