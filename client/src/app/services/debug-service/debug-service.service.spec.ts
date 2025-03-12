import { TestBed } from '@angular/core/testing';
import { DebugService } from './debug-service.service';
import { SocketService } from '@app/services/socket/socket.service';
import { DebugEvents } from '@common/gateway-events';
import { DebugResponse } from '@common/interfaces';

describe('DebugService', () => {
    let service: DebugService;
    let mockSocketService: jasmine.SpyObj<SocketService>;

    beforeEach(() => {
        mockSocketService = jasmine.createSpyObj('SocketService', ['sendMessage', 'on']);

        TestBed.configureTestingModule({
            providers: [DebugService, { provide: SocketService, useValue: mockSocketService }],
        });

        service = TestBed.inject(DebugService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should send the correct message when toggleDebug is called', () => {
        const roomId = 'room1';
        service.toggleDebug(roomId);
        expect(mockSocketService.sendMessage).toHaveBeenCalledWith(DebugEvents.ToggleDebug, { roomId });
    });

    it('should return the correct debug status with getDebug', (done) => {
        service.getDebug().subscribe((isDebug) => {
            expect(isDebug).toBe(false);
            done();
        });
    });

    it('should update the debug status when debugListener receives a response', (done) => {
        const debugResponse: DebugResponse = { isDebug: true };
        mockSocketService.on.and.callFake((event, callback) => {
            if (event === DebugEvents.ToggleDebug) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                callback(debugResponse as any);
            }
        });

        service.getDebug().subscribe((isDebug) => {
            if (isDebug) {
                expect(isDebug).toBe(true);
                done();
            }
        });

        service['debugListener']();
    });
});
