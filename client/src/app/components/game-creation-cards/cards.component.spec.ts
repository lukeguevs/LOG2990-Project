import { HttpErrorResponse } from '@angular/common/http';
import { EventEmitter } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Game } from '@app/classes/game-type';
import { AdminService } from '@app/services/admin-service';
import { of, throwError } from 'rxjs';
import { CardsComponent } from './cards.component';
import { Router } from '@angular/router';

const NOT_FOUND = 404;
const INTERNAL_SERVER_ERROR = 500;
const SMALL_GRID_SIZE = 10;
const MEDIUM_GRID_SIZE = 15;
const LARGE_GRID_SIZE = 20;
const N_PLAYERS_SMALL_GRID = 2;
const N_PLAYERS_MEDIUM_GRID = 4;
const N_PLAYERS_LARGE_GRID = 6;

describe('CardsComponent', () => {
    let component: CardsComponent;
    let fixture: ComponentFixture<CardsComponent>;
    let adminServiceSpy: jasmine.SpyObj<AdminService>;
    let routerSpy: jasmine.SpyObj<Router>;

    const mockGames: Game[] = [
        {
            _id: '1',
            name: 'Battle Arena',
            description: 'A fast-paced multiplayer battle game.',
            gameMode: 'CTF',
            isHidden: false,
            gridSize: 20,
            imagePayload: '',
            lastModified: '2025-01-28T10:00:00Z',
        },
        {
            _id: '2',
            name: 'Classique',
            description: 'Find the hidden treasures before your opponents!',
            gameMode: 'CTF',
            isHidden: true,
            gridSize: 15,
            imagePayload: '',
            lastModified: '2025-01-27T15:30:00Z',
        },
        {
            _id: '3',
            name: 'Classique',
            description: 'Navigate through complex mazes and escape!',
            gameMode: 'Classique',
            isHidden: false,
            gridSize: 10,
            imagePayload: '',
            lastModified: '2025-01-26T08:45:00Z',
        },
        {
            _id: '4',
            name: 'Space Invaders',
            description: 'Defend the galaxy from waves of alien invaders.',
            gameMode: 'CTF',
            isHidden: false,
            gridSize: 20,
            imagePayload: '',
            lastModified: '2025-01-25T14:20:00Z',
        },
    ];

    beforeEach(async () => {
        adminServiceSpy = jasmine.createSpyObj('AdminService', ['getGameById']);
        adminServiceSpy.getGameById.and.returnValue(of(mockGames[0]));
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [CardsComponent],
            providers: [
                { provide: AdminService, useValue: adminServiceSpy },
                { provide: Router, useValue: routerSpy },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CardsComponent);
        component = fixture.componentInstance;
        component.gameData = mockGames[0];
        component.gameUpdated = new EventEmitter<void>();
        spyOn(component.gameUpdated, 'emit');
        spyOn(window, 'alert');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call getGameModeImage and getMaxPlayers on ngOnInit', () => {
        spyOn(component, 'getGameModeImage');
        spyOn(component, 'getMaxPlayers');

        component.ngOnInit();

        expect(component.getGameModeImage).toHaveBeenCalled();
        expect(component.getMaxPlayers).toHaveBeenCalled();
    });

    it('getGameModeImage should return ctf game mode image on CTF input', () => {
        const result = component.getGameModeImage('CTF');
        expect(result).toBe('assets/ctf.png');
    });

    it('getGameModeImage should return classic game mode image on classique input', () => {
        const result = component.getGameModeImage('classique');
        expect(result).toBe('assets/classic.png');
    });

    it('getGameModeImage should return classic game mode image on default', () => {
        const result = component.getGameModeImage('randomInput');
        expect(result).toBe('assets/classic.png');
    });

    it('getMaxPlayers should return 2 if gridSize is small', () => {
        const result = component.getMaxPlayers(SMALL_GRID_SIZE);
        expect(result).toBe(N_PLAYERS_SMALL_GRID);
    });

    it('getMaxPlayers should return 4 if gridSize is medium', () => {
        const result = component.getMaxPlayers(MEDIUM_GRID_SIZE);
        expect(result).toBe(N_PLAYERS_MEDIUM_GRID);
    });

    it('getMaxPlayers should return 6 if gridSize is large', () => {
        const result = component.getMaxPlayers(LARGE_GRID_SIZE);
        expect(result).toBe(N_PLAYERS_LARGE_GRID);
    });

    it('getMaxPlayers should return 2 on default', () => {
        const result = component.getMaxPlayers(SMALL_GRID_SIZE + LARGE_GRID_SIZE);
        expect(result).toBe(N_PLAYERS_SMALL_GRID);
    });

    it('should call onCardClick when card is clicked', () => {
        spyOn(component, 'onCardClick');
        const cardElement = fixture.nativeElement.querySelector('.card');
        cardElement.dispatchEvent(new Event('click'));
        fixture.detectChanges();
        expect(component.onCardClick).toHaveBeenCalled();
    });

    it('onClick should indicate the user that the game doesn t exist and reload page if getGameById return NOT_FOUND', () => {
        const errorResponse = new HttpErrorResponse({
            status: NOT_FOUND,
            statusText: 'game not found',
        });

        adminServiceSpy.getGameById.and.returnValue(throwError(() => errorResponse));

        component.onCardClick();

        expect(adminServiceSpy.getGameById).toHaveBeenCalled();
        expect(window.alert).toHaveBeenCalledWith("Le jeu n'existe plus.");
        expect(component.gameUpdated.emit).toHaveBeenCalled();
    });

    it('onClick should call an alert for any other error', () => {
        const errorResponse = new HttpErrorResponse({
            status: INTERNAL_SERVER_ERROR,
        });

        adminServiceSpy.getGameById.and.returnValue(throwError(() => errorResponse));

        component.onCardClick();

        expect(adminServiceSpy.getGameById).toHaveBeenCalled();
        expect(window.alert).toHaveBeenCalled();
    });

    it('onClick should indicate user if game visibility has changed', () => {
        adminServiceSpy.getGameById.and.returnValue(of(mockGames[1]));

        component.onCardClick();

        expect(adminServiceSpy.getGameById).toHaveBeenCalled();
        expect(window.alert).toHaveBeenCalledWith("Le jeu n'est plus visible.");
        expect(component.gameUpdated.emit).toHaveBeenCalled();
    });

    it('Should redirect to character selection page if the game exists', () => {
        component.onCardClick();
        expect(adminServiceSpy.getGameById).toHaveBeenCalled();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/character-selection']);
    });
});
