import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { GameCreationPageComponent } from './game-creation-page.component';
import { AdminService } from '@app/services/admin-service';
import { Game } from '@app/classes/game-type';

describe('GameCreationPageComponent', () => {
    let component: GameCreationPageComponent;
    let fixture: ComponentFixture<GameCreationPageComponent>;
    let adminServiceSpy: jasmine.SpyObj<AdminService>;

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
            name: 'Classic',
            description: 'Find the hidden treasures before your opponents!',
            gameMode: 'Adventure',
            isHidden: true,
            gridSize: 15,
            imagePayload: '',
            lastModified: '2025-01-27T15:30:00Z',
        },
        {
            _id: '3',
            name: 'Classic',
            description: 'Navigate through complex mazes and escape!',
            gameMode: 'Puzzle',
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
            gridSize: 25,
            imagePayload: '',
            lastModified: '2025-01-25T14:20:00Z',
        },
    ];

    beforeEach(async () => {
        adminServiceSpy = jasmine.createSpyObj('AdminService', ['getAllGames']);
        adminServiceSpy.getAllGames.and.returnValue(of(mockGames));

        await TestBed.configureTestingModule({
            imports: [GameCreationPageComponent],
            providers: [
                { provide: AdminService, useValue: adminServiceSpy }, 
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(GameCreationPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should load only visible games (isHidden === false)', () => {
        adminServiceSpy.getAllGames.and.returnValue(of(mockGames));

        component.ngOnInit();
        expect(adminServiceSpy.getAllGames).toHaveBeenCalled();
        expect(component.cards).toEqual([
            mockGames[0],
            mockGames[2],
            mockGames[3],
        ]);
    });

    it('should handle errors from AdminService', () => {
        const error = { message: 'Failed to load games' };
        spyOn(window, 'alert'); 
        adminServiceSpy.getAllGames.and.returnValue(throwError(() => error));

        component.loadGames();
        expect(adminServiceSpy.getAllGames).toHaveBeenCalled();
        expect(window.alert).toHaveBeenCalledWith('Erreur lors du chargement des jeux : Failed to load games');
        expect(component.cards).toEqual([]);
    });

    it('should update the DOM with visible games only', () => {
        adminServiceSpy.getAllGames.and.returnValue(of(mockGames));

        component.loadGames();
        fixture.detectChanges(); 

        const compiled = fixture.nativeElement as HTMLElement;
        const cardElements = compiled.querySelectorAll('.card');
        expect(cardElements.length).toBe(3); 
    });
});
