import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';
import { VirtualPlayerTypes } from '@common/interfaces';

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

    kickPlayer(player: string, roomCode: string) {
        this.socket.emit('kickPlayer', { player, roomCode });
    }
    async requestAvatarUpdate(roomCode: string): Promise<{ selectedAvatars: string[] }> {
        return new Promise((resolve) => {
            if (!this.socket.connected) {
                this.connect();
            }
            this.socket.emit('avatarUpdate', { roomCode });

            this.socket.once('avatarUpdate', (response: { selectedAvatars: string[] }) => {
                resolve(response);
            });
        });
    }

    async sendMessage(event: string, message: unknown): Promise<unknown> {
        return new Promise((resolve, reject) => {
            if (!this.socket.connected) {
                reject(new Error('Socket is not connected'));
                return;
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
    async selectAvatar(playerData: unknown): Promise<unknown> {
        return new Promise((resolve, reject) => {
            if (!this.socket.connected) {
                this.connect();
            }
            this.socket.emit('selectAvatar', playerData);
            this.socket.once('selectAvatarResponse', (response: unknown) => {
                // @ts-ignore
                if (response && response.success) {
                    resolve(response);
                } else {
                    // @ts-ignore
                    reject(new Error(response ? response.message : 'Failed to select avatar'));
                }
            });
        });
    }
    async createGame(gameId: string): Promise<unknown> {
        return new Promise((resolve, reject) => {
            this.socket.emit('createGame', { gameId });

            this.socket.once('createGameResponse', (response: unknown) => {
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
    addVirtualPlayer(roomCode: string, type: VirtualPlayerTypes) {
        this.socket.emit('addVirtualPlayer', { roomCode, type });
    }
    async toggleLock(roomCode: string): Promise<boolean> {
        return new Promise((resolve) => {
            this.socket.emit('toggleLock', { roomCode });

            this.socket.once('lockUpdate', (response: { isLocked: boolean }) => {
                resolve(response.isLocked);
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
