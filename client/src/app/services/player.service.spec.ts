import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PlayerService } from './player.service';
import { SocketService } from '@app/services/socket.service';
import { AlertService } from '@app/services/alert.service';
import { Subject } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

describe('PlayerService', () => {
    let service: PlayerService;
    let socketServiceMock: jasmine.SpyObj<SocketService>;
    let alertServiceMock: jasmine.SpyObj<AlertService>;
    let routerMock: jasmine.SpyObj<Router>;

    beforeEach(() => {
        socketServiceMock = jasmine.createSpyObj('SocketService', ['sendMessage', 'isConnected', 'on', 'off', 'getSocketId', 'disconnect']);
        socketServiceMock.isConnected.and.returnValue(new Subject<boolean>());
        alertServiceMock = jasmine.createSpyObj('AlertService', ['alert']);
        routerMock = jasmine.createSpyObj('Router', ['navigate']);

        TestBed.configureTestingModule({
            providers: [
                PlayerService,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: SocketService, useValue: socketServiceMock },
                { provide: AlertService, useValue: alertServiceMock },
                { provide: Router, useValue: routerMock },
            ],
        });

        service = TestBed.inject(PlayerService);
    });

    it('should be created', fakeAsync(() => {
        expect(service).toBeTruthy();
        tick();
        expect(socketServiceMock.isConnected).toHaveBeenCalled();
    }));
});
