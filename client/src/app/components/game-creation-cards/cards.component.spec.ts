import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardsComponent } from './cards.component';
import { AdminService } from '@app/services/admin-service';
import { PlayerService } from '@app/services/player.service';
import { SocketService } from '@app/services/socket.service';
import { of, throwError } from 'rxjs';
import { Game } from '@common/interfaces';
import { GameSizes, Players } from '@common/constants';
import { HttpMessage } from '@common/httpMessage';
import { AlertService } from '@app/services/alert.service';

describe('CardsComponent', () => {
    let component: CardsComponent;
    let fixture: ComponentFixture<CardsComponent>;
    let mockAdminService: jasmine.SpyObj<AdminService>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockAlertService: jasmine.SpyObj<AlertService>;

    beforeEach(async () => {
        spyOn(window, 'alert').and.callFake(() => {
            return;
        });
        mockAdminService = jasmine.createSpyObj('AdminService', ['getGameById']);
        mockPlayerService = jasmine.createSpyObj('PlayerService', ['createGame']);
        mockSocketService = jasmine.createSpyObj('SocketService', ['isConnected', 'connect', 'off']);
        mockAlertService = jasmine.createSpyObj('AlertService', ['alert']);

        await TestBed.configureTestingModule({
            imports: [CardsComponent],
            providers: [
                { provide: AdminService, useValue: mockAdminService },
                { provide: PlayerService, useValue: mockPlayerService },
                { provide: SocketService, useValue: mockSocketService },
                { provide: AlertService, useValue: mockAlertService },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CardsComponent);
        component = fixture.componentInstance;
        component.gameData = { _id: '1', gameMode: 'CTF', gridSize: GameSizes.SMALL } as Game;
        mockSocketService.isConnected.and.returnValue(of(true));
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set gameModeImage and maxPlayers on init', () => {
        expect(component.gameModeImage).toBe('assets/ctf.png');
        expect(component.maxPlayers).toBe(Players.SMALL_MAP);
    });

    it('should connect socket if not connected', () => {
        mockSocketService.isConnected.and.returnValue(of(false));
        component.ngOnInit();
        expect(mockSocketService.connect).toHaveBeenCalled();
    });

    it('should unsubscribe and remove listener on destroy', () => {
        component.ngOnDestroy();
        expect(mockSocketService.off).toHaveBeenCalledWith('codeValidation');
    });

    it('should return correct game mode image', () => {
        expect(component.getGameModeImage('CTF')).toBe('assets/ctf.png');
        expect(component.getGameModeImage('classique')).toBe('assets/classic.png');
        expect(component.getGameModeImage('unknown')).toBe('assets/classic.png');
    });

    it('should return correct max players', () => {
        expect(component.getMaxPlayers(GameSizes.SMALL)).toBe(Players.SMALL_MAP);
        expect(component.getMaxPlayers(GameSizes.MED)).toBe(Players.MED_MAP);
        expect(component.getMaxPlayers(GameSizes.BIG)).toBe(Players.BIG_MAP);
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        expect(component.getMaxPlayers(999)).toBe(Players.SMALL_MAP);
    });

    it('should handle card click for visible game', () => {
        mockAdminService.getGameById.and.returnValue(of({ isHidden: false, _id: '1' } as Game));
        component.onCardClick();
        expect(mockPlayerService.createGame).toHaveBeenCalledWith('1');
    });

    it('should handle card click for hidden game', () => {
        mockAdminService.getGameById.and.returnValue(of({ isHidden: true } as Game));
        spyOn(component.gameUpdated, 'emit');
        component.onCardClick();
        expect(mockAlertService.alert).toHaveBeenCalledWith("Le jeu n'est plus visible.");
        expect(component.gameUpdated.emit).toHaveBeenCalled();
    });

    it('should handle not found error', () => {
        mockAdminService.getGameById.and.returnValue(throwError(() => ({ status: HttpMessage.NOT_FOUND })));
        spyOn(component.gameUpdated, 'emit');
        component.onCardClick();
        expect(mockAlertService.alert).toHaveBeenCalledWith("Le jeu n'existe plus.");
        expect(component.gameUpdated.emit).toHaveBeenCalled();
    });

    it('should handle other errors', () => {
        mockAdminService.getGameById.and.returnValue(throwError(() => 'Some error'));
        component.onCardClick();
        expect(mockAlertService.alert).toHaveBeenCalledWith('Some error');
    });
});
