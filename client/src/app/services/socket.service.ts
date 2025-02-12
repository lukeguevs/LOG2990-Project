import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class SocketService {
    private socket: WebSocket;
    private messageSubject: Subject<unknown> = new Subject<unknown>();

    connect(url: string) {
        this.socket = new WebSocket(url);

        // Listen for incoming messages
        this.socket.onmessage = (event) => {
            this.messageSubject.next(event.data);
        };

        // Handle connection opening
        this.socket.onopen = () => {
            console.log('WebSocket connection established');
        };

        // Handle connection closing
        this.socket.onclose = () => {
            console.log('WebSocket connection closed');
        };

        // Handle connection errors
        this.socket.onerror = (error) => {
            console.error('WebSocket error', error);
        };
    }

    sendMessage(message: unknown) {
        if (this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify(message));
        } else {
            console.error('WebSocket is not open');
        }
    }

    onMessage() {
        return this.messageSubject.asObservable();
    }

    disconnect() {
        if (this.socket) {
            this.socket.close();
        }
    }
}
