import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { JoinPageComponent } from './join-page.component';
import { Router } from '@angular/router';
import { SocketService } from '@app/services/socket.service';
import { PlayerService } from '@app/services/player.service';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { GameRoomEvents } from '@common/gateway-events';
import { SocketResponse } from '@app/interfaces/socket-responses';
import { AlertService } from '@app/services/alert.service';

describe('JoinPageComponent', () => {
    let component: JoinPageComponent;
    let fixture: ComponentFixture<JoinPageComponent>;
    let mockRouter: jasmine.SpyObj<Router>;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;
    let mockAlertService: jasmine.SpyObj<AlertService>;

    beforeEach(async () => {
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);
        mockSocketService = jasmine.createSpyObj('SocketService', ['isConnected', 'on', 'off']);
        mockPlayerService = jasmine.createSpyObj('PlayerService', ['joinGame']);
        mockAlertService = jasmine.createSpyObj('AlertService', ['alert']);

        await TestBed.configureTestingModule({
            imports: [FormsModule, JoinPageComponent],
            providers: [
                { provide: Router, useValue: mockRouter },
                { provide: SocketService, useValue: mockSocketService },
                { provide: PlayerService, useValue: mockPlayerService },
                { provide: AlertService, useValue: mockAlertService },
            ],
        }).compileComponents();

        mockSocketService.isConnected.and.returnValue(of(true));
        mockRouter.navigate.and.callFake(async () => {
            return new Promise<boolean>((resolve) => {
                setTimeout(() => {
                    resolve(true);
                }, 0);
            });
        });

        fixture = TestBed.createComponent(JoinPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should setup socket listeners when connected', () => {
        expect(mockSocketService.on).toHaveBeenCalledWith(GameRoomEvents.CodeValidation, jasmine.any(Function));
    });

    it('should unsubscribe from socket events on destroy', () => {
        component.ngOnDestroy();
        expect(mockSocketService.off).toHaveBeenCalledWith(GameRoomEvents.CodeValidation);
    });

    it('should validate room code correctly', () => {
        component.roomCode = '1234';
        expect(component.isValidCode()).toBeTrue();

        component.roomCode = '123';
        expect(component.isValidCode()).toBeFalse();

        component.roomCode = '12345';
        expect(component.isValidCode()).toBeFalse();

        component.roomCode = 'abcd';
        expect(component.isValidCode()).toBeFalse();
    });

    it('should call joinGame when submitting a valid code', () => {
        component.roomCode = '1234';
        component.onSubmit();
        expect(mockPlayerService.joinGame).toHaveBeenCalledWith('1234');
    });

    it('should not call joinGame when submitting an invalid code', () => {
        component.roomCode = '123';
        component.onSubmit();
        expect(mockPlayerService.joinGame).not.toHaveBeenCalled();
    });

    it('should handle successful code validation', fakeAsync(() => {
        const successResponse: SocketResponse = { success: true, message: 'Success' };
        mockSocketService.on.and.callFake(<T>(event: string, callback: (data: T) => void) => {
            if (event === GameRoomEvents.CodeValidation) {
                callback(successResponse as unknown as T);
            }
        });

        component.roomCode = '1234';
        component['setupSocketListeners']();
        tick();

        expect(mockPlayerService.roomId).toBe('1234');
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/stats/1234']);
    }));
    it('should handle failed code validation', fakeAsync(() => {
        const failureResponse: SocketResponse = { success: false, message: 'Invalid code' };
        mockSocketService.on.and.callFake(<T>(event: string, callback: (data: T) => void) => {
            if (event === GameRoomEvents.CodeValidation) {
                callback(failureResponse as unknown as T);
            }
        });

        component['setupSocketListeners']();
        tick();

        expect(mockAlertService.alert).toHaveBeenCalledWith('Invalid code');
        expect(mockRouter.navigate).not.toHaveBeenCalled();
    }));
});
