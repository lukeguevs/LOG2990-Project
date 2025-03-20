import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { ActiveGridService } from './active-grid.service';
import { environment } from 'src/environments/environment';
import { Grid } from '@common/interfaces';
import { GAME_DATA } from '@common/constants.spec';
import { MockService } from 'ng-mocks';
import { AlertService } from '../alert/alert.service';
import { of, throwError } from 'rxjs';

fdescribe('ActiveGridService', () => {
    let service: ActiveGridService;
    let httpTestingController: HttpTestingController;
    let router: Router;
    let httpClient: HttpClient;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                ActiveGridService,
                provideHttpClient(),
                provideHttpClientTesting(),
                {
                    provide: AlertService,
                    useValue: MockService(AlertService),
                },
                {
                    provide: Router,
                    useValue: {
                        navigate: jasmine.createSpy('navigate').and.returnValue(Promise.resolve(true)),
                        events: of(),
                        getCurrentNavigation: jasmine.createSpy('getCurrentNavigation').and.returnValue({
                            finalUrl: {
                                toString: () => '/loading/test-room-id',
                            },
                        }),
                    },
                },
            ],
        });

        service = TestBed.inject(ActiveGridService);
        httpTestingController = TestBed.inject(HttpTestingController);
        router = TestBed.inject(Router);
        httpClient = TestBed.inject(HttpClient);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    // it('should load grid data successfully', () => {
    //     const mockRoomId = 'test-room-id';
    //     const mockGridData = GAME_DATA as Grid;
    //
    //     // Spy on http.post and return an observable with mock data
    //     spyOn(httpClient, 'post').and.returnValue(of(mockGridData));
    //
    //     service.loadGrid(mockRoomId);
    //
    //     // Verify that http.post was called with the correct URL and body
    //     expect(httpClient.post).toHaveBeenCalledWith(`${environment.serverUrl}/game/start`, { roomId: mockRoomId });
    //
    //     // Verify that the grid data is updated
    //     service.grid$.subscribe((grid) => {
    //         expect(grid).toEqual(mockGridData);
    //     });
    // });

    it('should handle error when loading grid data fails', () => {
        const mockRoomId = 'test-room-id';
        const mockError = { error: { error: 'Failed to load grid' } };
        spyOn(httpClient, 'post').and.returnValue(throwError(() => mockError));

        service.loadGrid(mockRoomId);
        expect(httpClient.post).toHaveBeenCalledWith(`${environment.serverUrl}/game/start`, { roomId: mockRoomId });
        expect(router.navigate).toHaveBeenCalledWith(['/home']);
    });

    it('should navigate to home when roomId is empty', () => {
        const mockRoomId = '';

        service.loadGrid(mockRoomId);
        expect(router.navigate).toHaveBeenCalledWith(['/home']);
    });

    it('should handle unknown error when loading grid data', () => {
        const mockRoomId = 'test-room-id';
        const mockError = { error: 'An unknown error occurred' };
        spyOn(httpClient, 'post').and.returnValue(throwError(() => mockError));

        service.loadGrid(mockRoomId);
        expect(router.navigate).toHaveBeenCalledWith(['/home']);
    });

    it('should handle network error when loading grid data', () => {
        const mockRoomId = 'test-room-id';
        spyOn(httpClient, 'post').and.returnValue(throwError(() => new ErrorEvent('Network error')));

        service.loadGrid(mockRoomId);
        expect(router.navigate).toHaveBeenCalledWith(['/home']);
    });

    it('should set up movement and logic listeners on successful grid load', () => {
        const mockRoomId = 'test-room-id';
        const mockGridData = GAME_DATA as Grid;
        spyOn(httpClient, 'post').and.returnValue(of(mockGridData));
        const setUpSpy = spyOn(service as any, 'setUpMovementListeners');
        const setLogicSpy = spyOn(service as any, 'setLogicListeners');
        service.loadGrid(mockRoomId);
        expect(setUpSpy).toHaveBeenCalled();
        expect(setLogicSpy).toHaveBeenCalled();
    });
});
