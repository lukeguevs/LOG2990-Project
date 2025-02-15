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
        this.socket = io(environment.serverUrl.replace('api', ''), {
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
    on(event: string, callback: (data: unknown) => void) {
        this.socket.on(event, callback);
    }
    off(event: string, callback?: (data: unknown) => void) {
        this.socket.off(event, callback);
    }
    async sendMessage(event: string, message: unknown): Promise<unknown> {
        return new Promise((resolve, reject) => {
            if (!this.socket.connected) {
                this.socket.connect();
            }

            this.socket.emit(event, message, (response: unknown) => {
                // @ts-ignore
                if (response && response.success) {
                    resolve(response);
                } else {
                    // @ts-ignore
                    reject(new Error(response ? response.message : 'Unknown error'));
                }
            });
        });
    }
    async sendMessageAndWait(event: string, message: unknown): Promise<unknown> {
        return new Promise((resolve, reject) => {
            this.socket.emit(event, message);

            this.socket.once(event, (response: unknown) => {
                // @ts-ignore
                if (response && response.success) {
                    resolve(response);
                } else {
                    // @ts-ignore
                    reject(new Error(response ? response.message : 'Failed to create game'));
                }
            });
        });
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
