import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class SocketService {
    private socket: Socket;
    private connectionStatus = new BehaviorSubject<boolean>(false);

    constructor() {
        this.socket = io(environment.socketUrl, {
            transports: ['websocket'],
            autoConnect: false,
        });

        this.setupSocketListeners();
    }
    connect() {
        if (!this.socket.connected) {
            this.socket.connect();
        }
    }
    disconnect() {
        this.socket.disconnect();
    }

    isConnected(): Observable<boolean> {
        return this.connectionStatus.asObservable();
    }
    on<T>(event: string, callback: (data: T) => void) {
        this.socket.on(event, callback);
    }
    off<T>(event: string, callback?: (data: T) => void) {
        this.socket.off(event, callback);
    }
    sendMessage(event: string, message: unknown): void {
        if (!this.socket.connected) {
            this.socket.connect();
        }
        this.socket.emit(event, message);
    }
    getSocketId(): string {
        return this.socket.id as string;
    }
    private setupSocketListeners() {
        this.socket.on('connect', () => {
            this.connectionStatus.next(true);
        });

        this.socket.on('disconnect', () => {
            this.connectionStatus.next(false);
        });

        this.socket.on('connect_error', () => {
            this.connectionStatus.next(false);
        });
    }
}
