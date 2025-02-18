import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';

@Injectable({
  providedIn: 'root'
})
export class GameLogicService {
  private socket: Socket;

  constructor() {
    this.socket = io('http://localhost:3000');
  }

  sendPlayerAction(playerId: string, action: string, targetPosition?: { x: number; y: number }) {
    this.socket.emit('playerAction', { playerId, action, targetPosition });
  }

  sendCombatAction(playerId: string, action: 'attack' | 'escape') {
    this.socket.emit('combatAction', { playerId, action });
  }


  onGameUpdate(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('gameUpdate', (data) => {
        observer.next(data);
      });

      return () => this.socket.off('gameUpdate');
    });
  }

  onCombatUpdate(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('combatUpdate', (data) => {
        observer.next(data);
      });

      return () => this.socket.off('combatUpdate');
    });
  }
}
