import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Game } from '@common/constants';
import { environment } from 'src/environments/environment';
import { AdminService } from './admin-service';
import { httpMessage } from '@common/httpMessage';

describe('AdminService', () => {
    let service: AdminService;
    let httpMock: HttpTestingController;

    const apiUrl = environment.serverUrl + '/game/';

    const mockGames: Game[] = [
        { _id: '1', name: 'Game 1', gameMode: 'Classic', gridSize: 10, isHidden: false, imagePayload: '', description: '', lastModified: '' },
        { _id: '2', name: 'Game 2', gameMode: 'CTF', gridSize: 15, isHidden: false, imagePayload: '', description: '', lastModified: '' },
        { _id: '3', name: 'Game 3', gameMode: 'Classic', gridSize: 20, isHidden: true, imagePayload: '', description: '', lastModified: '' },
    ];

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [AdminService],
        });

        service = TestBed.inject(AdminService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('getAllGames', () => {
        it('should retrieve all games from the API via GET', () => {
            service.getAllGames().subscribe((games) => {
                expect(games).toEqual(mockGames);
                expect(games.length).toBe(mockGames.length);
            });

            const req = httpMock.expectOne(apiUrl);
            expect(req.request.method).toBe('GET');
            req.flush(mockGames);
        });
        it('should handle error when getAllGames fails', () => {
            service.getAllGames().subscribe({
                next: () => fail('Expected error, but got success response'),
                error: (error) => expect(error.status).toBe(httpMessage.INTERNAL_SERVER_ERROR),
            });
            const req = httpMock.expectOne(apiUrl);
            expect(req.request.method).toBe('GET');
            req.flush('Error fetching games', { status: httpMessage.INTERNAL_SERVER_ERROR, statusText: 'Internal Server Error' });
        });
    });

    describe('getGameById', () => {
        it('should retrieve a single game by ID via GET', () => {
            for (let i = 1; i <= mockGames.length; i++) {
                service.getGameById(i.toString()).subscribe((game) => {
                    expect(game).toEqual(mockGames[i - 1]);
                });
                const req = httpMock.expectOne(`${apiUrl}${i}`);
                expect(req.request.method).toBe('GET');
                req.flush(mockGames[i - 1]);
            }
        });

        it('should handle error when getGameById fails', () => {
            for (let i = 1; i <= mockGames.length; i++) {
                service.getGameById(i.toString()).subscribe({
                    next: () => fail('Expected error, but got success response'),
                    error: (error) => expect(error.status).toBe(httpMessage.NOT_FOUND),
                });
                const req = httpMock.expectOne(`${apiUrl}${i}`);
                req.flush('Game not found', { status: httpMessage.NOT_FOUND, statusText: 'Not Found' });
            }
        });
    });

    describe('updateVisibility', () => {
        it('should send a PATCH request to update game visibility', () => {
            for (let i = 1; i <= mockGames.length; i++) {
                service.updateVisibility(i.toString()).subscribe(() => {
                    expect(true).toBeTrue();
                });
                const req = httpMock.expectOne(`${apiUrl}isHidden/${i}`);
                expect(req.request.method).toBe('PATCH');
                req.flush(null);
            }
        });

        it('should handle error when updateVisibility fails', () => {
            for (let i = 1; i <= mockGames.length; i++) {
                service.updateVisibility(i.toString()).subscribe({
                    next: () => fail('Expected error, but got success response'),
                    error: (error) => expect(error.status).toBe(httpMessage.BAD_REQUEST),
                });
                const req = httpMock.expectOne(`${apiUrl}isHidden/${i}`);
                req.flush('Invalid request', { status: httpMessage.BAD_REQUEST, statusText: 'Bad Request' });
            }
        });
    });

    describe('deleteGame', () => {
        it('should send a DELETE request to remove a game', () => {
            for (let i = 1; i <= mockGames.length; i++) {
                service.deleteGame('2').subscribe(() => {
                    expect(true).toBeTrue();
                });
                const req = httpMock.expectOne(`${apiUrl}2`);
                expect(req.request.method).toBe('DELETE');
                req.flush(null);
            }
        });

        it('should handle error when deleteGame fails', () => {
            for (let i = 1; i <= mockGames.length; i++) {
                service.deleteGame('2').subscribe({
                    next: () => fail('Expected error, but got success response'),
                    error: (error) => expect(error.status).toBe(httpMessage.INTERNAL_SERVER_ERROR),
                });
                const req = httpMock.expectOne(`${apiUrl}2`);
                req.flush('Deletion failed', { status: httpMessage.INTERNAL_SERVER_ERROR, statusText: 'Internal Server Error' });
            }
        });
    });
});
