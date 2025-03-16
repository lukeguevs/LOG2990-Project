import { TestBed } from '@angular/core/testing';
import { TimeService } from './time.service';
import { SocketService } from '@app/services/socket/socket.service';
import { PlayerService } from '@app/services/player/player.service';
import { TURN_TIME } from '@common/constants';
import { TimerEvents } from '@common/gateway-events';
import { take } from 'rxjs';

describe('TimeService', () => {
    let service: TimeService;
    let socketServiceSpy: jasmine.SpyObj<SocketService>;

    beforeEach(() => {
        const socketSpy = jasmine.createSpyObj('SocketService', ['sendMessage', 'on', 'off']);
        const playerSpy = jasmine.createSpyObj('PlayerService', ['roomId'], { roomId: 'testRoomId' });

        TestBed.configureTestingModule({
            providers: [TimeService, { provide: SocketService, useValue: socketSpy }, { provide: PlayerService, useValue: playerSpy }],
        });

        service = TestBed.inject(TimeService);
        socketServiceSpy = TestBed.inject(SocketService) as jasmine.SpyObj<SocketService>;
        service.init();
    });

    const triggerTimeUpdate = (payload: unknown) => {
        const handler = socketServiceSpy.on.calls.allArgs().find((args) => args[0] === TimerEvents.TimerUpdate)?.[1];
        if (handler) handler(payload);
    };
    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should start the timer', () => {
        service.startTimer();
        expect(socketServiceSpy.sendMessage).toHaveBeenCalledWith(TimerEvents.StartTimer, { roomId: 'testRoomId', startValue: TURN_TIME });
    });

    it('should stop the timer', () => {
        service.stopTimer();
        expect(socketServiceSpy.sendMessage).toHaveBeenCalledWith(TimerEvents.StopTimer, { roomId: 'testRoomId' });
    });

    it('should reset the timer with default time', () => {
        service.resetTimer();
        expect(socketServiceSpy.sendMessage).toHaveBeenCalledWith(TimerEvents.ResetTimer, { roomId: 'testRoomId', startValue: undefined });
    });

    it('should reset the timer with specified time', () => {
        const resetTime = 30;
        service.resetTimer(resetTime);
        expect(socketServiceSpy.sendMessage).toHaveBeenCalledWith(TimerEvents.ResetTimer, { roomId: 'testRoomId', startValue: resetTime });
    });

    it('should return time observable', (done) => {
        service
            .getTimeObservable()
            .pipe(take(1))
            .subscribe((time) => {
                expect(time).toBe('--');
                done();
            });
    });
    it('should update time on TimerUpdate event', () => {
        const timeUpdatePayload = { timeLeft: 50 };
        triggerTimeUpdate(timeUpdatePayload);
        expect(service['time$'].value).toBe(timeUpdatePayload.timeLeft);
    });
    it('should reset the timer to --', () => {
        service.reset();
        expect(service['time$'].value).toBe('--');
    });
});
