import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket/socket.service';
import { DebugEvents } from '@common/gateway-events';
import { DebugResponse, SocketPayload } from '@common/interfaces';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class DebugService {
    private isDebugSubject = new BehaviorSubject<boolean>(false);
    constructor(private socketService: SocketService) {
        this.debugListener();
    }
    get isDebug(): Observable<boolean> {
        return this.isDebugSubject.asObservable();
    }
    toggleDebug(roomId: string) {
        this.socketService.sendMessage<SocketPayload>(DebugEvents.ToggleDebug, { roomId });
    }
    debugListener() {
        this.socketService.on<DebugResponse>(DebugEvents.ToggleDebug, (response) => {
            this.isDebugSubject.next(response.isDebug);
        });
    }
}
