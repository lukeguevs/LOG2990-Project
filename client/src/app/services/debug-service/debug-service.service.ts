import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket/socket.service';
import { DebugEvents } from '@common/gateway-events';
import { DebugResponse, SocketPayload } from '@common/interfaces';
import { BehaviorSubject, Observable, Subject, takeUntil } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class DebugService {
    private isDebugSubject = new BehaviorSubject<boolean>(false);
    private destroy$ = new Subject<void>();
    private isInitialized = false;
    constructor(private socketService: SocketService) {
        this.debugListener();
    }
    get isDebug(): Observable<boolean> {
        return this.isDebugSubject.asObservable();
    }
    init() {
        if (!this.isInitialized) {
            this.debugListener();
        }
    }
    toggleDebug(roomId: string) {
        this.socketService.sendMessage<SocketPayload>(DebugEvents.ToggleDebug, { roomId });
    }
    private debugListener() {
        this.isInitialized = true;
        this.socketService.on<DebugResponse>(DebugEvents.ToggleDebug, (response) => {
            this.isDebugSubject.next(response.isDebug);
        });
        this.socketService
            .isConnected()
            .pipe(takeUntil(this.destroy$))
            .subscribe((isConnected) => {
                if (!isConnected) {
                    this.reset();
                }
            });
    }
    private reset() {
        this.socketService.off(DebugEvents.ToggleDebug);
        this.destroy$.next();
        this.destroy$.complete();
    }
}
