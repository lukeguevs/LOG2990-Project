import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActiveGridService } from './active-grid.service';
import { SocketService } from '@app/services/socket/socket.service';
import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
import { TurnService } from '@app/services/turn/turn-service';
import { environment } from 'src/environments/environment';
import { Grid } from '@common/interfaces';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { GAME_DATA } from '@common/constants.spec';

describe('ActiveGridService', () => {
    let service: ActiveGridService;
    let httpMock: HttpTestingController;
    let socketServiceMock: jasmine.SpyObj<SocketService>;
    let playerMovementServiceMock: jasmine.SpyObj<PlayerMovementService>;
    let turnServiceMock: jasmine.SpyObj<TurnService>;
    let routerMock: jasmine.SpyObj<Router>;

    const mockRoomId = 'test-room-id';
    const mockGrid: Grid = { ...GAME_DATA } as Grid;

    beforeEach(() => {
        socketServiceMock = jasmine.createSpyObj('SocketService', ['disconnect', 'sendMessage', 'on', 'off']);
        playerMovementServiceMock = jasmine.createSpyObj('PlayerMovementService', ['reachableTiles']);
        turnServiceMock = jasmine.createSpyObj('TurnService', ['init', 'alert', 'ngOnDestroy']);
        routerMock = jasmine.createSpyObj('Router', ['navigate']);
        routerMock.navigate.and.returnValue(Promise.resolve(true));

        TestBed.configureTestingModule({
            providers: [
                ActiveGridService,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: SocketService, useValue: socketServiceMock },
                { provide: PlayerMovementService, useValue: playerMovementServiceMock },
                { provide: TurnService, useValue: turnServiceMock },
                { provide: Router, useValue: routerMock },
            ],
        });

        service = TestBed.inject(ActiveGridService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
    function setupHttpMock(url: string, method: string, response: any, status: number = 200) {
        const req = httpMock.expectOne(url);
        expect(req.request.method).toBe(method);
        req.flush(response, { status, statusText: '' });
        tick();
    }

    it('should make a POST request to load the grid', fakeAsync(() => {
        service.loadGrid(mockRoomId);
        setupHttpMock(`${environment.serverUrl}/game/start`, 'POST', mockGrid);
        service.grid$.subscribe((grid) => {
            expect(grid).toEqual(mockGrid);
        });
    }));

    it('should handle error when loading grid fails', fakeAsync(() => {
        const mockError = { error: { error: 'Test error message' } };

        service.loadGrid(mockRoomId);
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        setupHttpMock(`${environment.serverUrl}/game/start`, 'POST', mockError, 500);
        tick();
        expect(socketServiceMock.disconnect).toHaveBeenCalled();
        expect(turnServiceMock.alert).toHaveBeenCalledWith('Test error message');
        expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
    }));

    it('should navigate to home if roomId is empty', fakeAsync(() => {
        const emptyRoomId = '';
        service.loadGrid(emptyRoomId);
        httpMock.expectNone(`${environment.serverUrl}/game/start`);
        tick();
        expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
        expect(turnServiceMock.alert).toHaveBeenCalledWith('Vous avez quitter la partie');
    }));
});
