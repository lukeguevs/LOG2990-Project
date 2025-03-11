import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket/socket.service';
import { DebugEvents } from '@common/gateway-events';
import { DebugResponse, SocketPayload } from '@common/interfaces';

@Injectable({
    providedIn: 'root',
})
export class DebugService {
    private isDebug = false;
    constructor(private socketService: SocketService) {
        this.debugListener();
    }
    toggleDebug(roomId: string) {
        this.socketService.sendMessage<SocketPayload>(DebugEvents.ToggleDebug, { roomId });
    }
    getDebug() {
        return this.isDebug;
    }
    debugListener() {
        this.socketService.on<DebugResponse>(DebugEvents.ToggleDebug, (response) => {
            this.isDebug = response.isDebug;
        });
    }
}
