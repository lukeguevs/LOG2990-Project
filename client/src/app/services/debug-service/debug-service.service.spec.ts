import { TestBed } from '@angular/core/testing';
import { DebugService } from './debug-service.service';
import { SocketService } from '@app/services/socket/socket.service';
import { DebugEvents } from '@common/gateway-events';
import { Subject } from 'rxjs';

describe('DebugService', () => {
    let service: DebugService;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let disconnectSubject: Subject<boolean>;

    beforeEach(() => {
        // Create a spy object for SocketService with the required methods
        mockSocketService = jasmine.createSpyObj('SocketService', ['sendMessage', 'on', 'off', 'isConnected']);

        // Mock isConnected to return a new Subject for each test
        disconnectSubject = new Subject<boolean>();
        mockSocketService.isConnected.and.returnValue(disconnectSubject);

        // Configure the TestBed with the DebugService and the mocked SocketService
        TestBed.configureTestingModule({
            providers: [DebugService, { provide: SocketService, useValue: mockSocketService }],
        });

        // Inject the service
        service = TestBed.inject(DebugService);
    });

    afterEach(() => {
        // Clean up the disconnectSubject
        disconnectSubject.complete();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should initialize and set up the debug listener in the constructor', () => {
        expect(mockSocketService.on).toHaveBeenCalledWith(DebugEvents.ToggleDebug, jasmine.any(Function));
    });

    it('should not initialize the debug listener again if already initialized', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const debugListenerSpy = spyOn(service as any, 'debugListener');
        service.init();
        expect(debugListenerSpy).not.toHaveBeenCalled();
    });

    it('should toggle debug mode and send the correct message', () => {
        const roomId = 'room1';
        service.toggleDebug(roomId);
        expect(mockSocketService.sendMessage).toHaveBeenCalledWith(DebugEvents.ToggleDebug, { roomId });
    });

    it('should reset the service when the socket disconnects', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const resetSpy = spyOn(service as any, 'reset');
        disconnectSubject.next(false);
        expect(resetSpy).toHaveBeenCalled();
    });

    it('should reset the service and clean up resources', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const resetSpy = spyOn(service as any, 'reset').and.callThrough();
        service['reset']();

        expect(mockSocketService.off).toHaveBeenCalledWith(DebugEvents.ToggleDebug);

        expect(resetSpy).toHaveBeenCalled();
    });
    it('should return the correct debug status with isDebug', (done) => {
        service.isDebug.subscribe((isDebug) => {
            expect(isDebug).toBe(false);
            done();
        });
    });
});
