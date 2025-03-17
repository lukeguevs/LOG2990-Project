import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminService } from '@app/services/admin-service/admin-service';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { GameModes, GameSizes, Players } from '@common/enums';
import { HttpMessage } from '@common/http-message';
import { Game } from '@common/types';
import { of, throwError } from 'rxjs';
import { CardsComponent } from './cards.component';

describe('CardsComponent', () => {
    let component: CardsComponent;
    let fixture: ComponentFixture<CardsComponent>;
    let mockAdminService: jasmine.SpyObj<AdminService>;
    let MOCK_PLAYERService: jasmine.SpyObj<PlayerService>;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockAlertService: jasmine.SpyObj<AlertService>;

    beforeEach(async () => {
        spyOn(window, 'alert').and.callFake(() => {
            return;
        });
        mockAdminService = jasmine.createSpyObj('AdminService', ['getGameById']);
        MOCK_PLAYERService = jasmine.createSpyObj('PlayerService', ['createGame']);
        mockSocketService = jasmine.createSpyObj('SocketService', ['isConnected', 'connect', 'off']);
        mockAlertService = jasmine.createSpyObj('AlertService', ['alert']);

        await TestBed.configureTestingModule({
            imports: [CardsComponent],
            providers: [
                { provide: AdminService, useValue: mockAdminService },
                { provide: PlayerService, useValue: MOCK_PLAYERService },
                { provide: SocketService, useValue: mockSocketService },
                { provide: AlertService, useValue: mockAlertService },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CardsComponent);
        component = fixture.componentInstance;
        component.gameData = { _id: '1', gameMode: GameModes.CTF, gridSize: GameSizes.SMALL } as Game;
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

    it('should return correct game mode image', () => {
        expect(component.getGameModeImage(GameModes.CTF)).toBe('assets/ctf.png');
        expect(component.getGameModeImage(GameModes.CLASSIC)).toBe('assets/classic.png');
        expect(component.getGameModeImage('unknown')).toBe('assets/classic.png');
    });

    it('should return correct max players', () => {
        expect(component.getMaxPlayers(GameSizes.SMALL)).toBe(Players.SMALL_MAP);
        expect(component.getMaxPlayers(GameSizes.MEDIUM)).toBe(Players.MED_MAP);
        expect(component.getMaxPlayers(GameSizes.BIG)).toBe(Players.BIG_MAP);
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        expect(component.getMaxPlayers(999)).toBe(Players.SMALL_MAP);
    });

    it('should handle card click for visible game', () => {
        mockAdminService.getGameById.and.returnValue(of({ isHidden: false, _id: '1' } as Game));
        component.onCardClick();
        expect(MOCK_PLAYERService.createGame).toHaveBeenCalledWith('1');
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
