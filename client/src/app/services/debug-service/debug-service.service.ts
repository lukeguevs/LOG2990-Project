import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket/socket.service';
import { DebugEvents } from '@common/gateway-events';
import { DebugResponse, SocketPayload } from '@common/interfaces';
import { BehaviorSubject, Observable, Subject, takeUntil } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class DebugService {
    private _isDebugSubject = new BehaviorSubject<boolean>(false);
    private _destroy$ = new Subject<void>();
    private _isInitialized = false;
    constructor(private socketService: SocketService) {
        this.debugListener();
    }
    get isDebug(): Observable<boolean> {
        return this._isDebugSubject.asObservable();
    }
    init() {
        if (!this._isInitialized) {
            this.debugListener();
        }
    }
    toggleDebug(roomId: string) {
        this.socketService.sendMessage<SocketPayload>(DebugEvents.ToggleDebug, { roomId });
    }
    private debugListener() {
        this._isInitialized = true;
        this.socketService.on<DebugResponse>(DebugEvents.ToggleDebug, (response) => {
            this._isDebugSubject.next(response.isDebug);
        });
        this.socketService
            .isConnected()
            .pipe(takeUntil(this._destroy$))
            .subscribe((isConnected) => {
                if (!isConnected) {
                    this._isInitialized = false;
                    this.reset();
                }
            });
    }
    private reset() {
        this.socketService.off(DebugEvents.ToggleDebug);
        this._destroy$.next();
        this._destroy$.complete();
    }
}
