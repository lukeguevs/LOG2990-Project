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

    it('should return the correct debug status with getDebug', () => {
        expect(service.getDebug()).toBe(false);
        service['isDebug'] = true;
        expect(service.getDebug()).toBe(true);
    });

    it('should update the debug status when debugListener receives a response', () => {
        const debugResponse: DebugResponse = { isDebug: true };
        mockSocketService.on.calls.mostRecent().args[1](debugResponse);
        expect(service.getDebug()).toBe(true);
    });
});
