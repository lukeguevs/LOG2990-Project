import { Injectable } from '@angular/core';
import { Player } from '@common/interfaces';
import { Observable } from 'rxjs';
import { SocketService } from './socket.service';

@Injectable({
    providedIn: 'root',
    providedIn: 'root',
})
export class ActionLogicService {
    constructor(private socketService: SocketService) {}

    startGame(roomId: string) {
        this.socketService.sendMessage('start', roomId);
    }

    sendPlayerAction(action: string, player: Player) {
        this.socketService.sendMessage('playerAction', {
            playerId: player.id,
            position: player.position,
            action,
        });
    }

    sendCombatAction(player: Player, action: 'attack' | 'escape') {
        this.socketService.sendMessage('combatAction', { playerId: player.id, action });
    }

    onGameUpdate(): Observable<unknown> {
        return new Observable((observer) => {
            const callback = (data: unknown) => observer.next(data);
            this.socketService.on('gameUpdate', callback);

            return () => this.socketService.off('gameUpdate', callback);
        });
    }

    onCombatUpdate(): Observable<unknown> {
        return new Observable((observer) => {
            const callback = (data: unknown) => observer.next(data);
            this.socketService.on('combatUpdate', callback);

            return () => this.socketService.off('combatUpdate', callback);
        });
    }
    onCombatUpdate(): Observable<unknown> {
        return new Observable((observer) => {
            const callback = (data: unknown) => observer.next(data);
            this.socketService.on('combatUpdate', callback);

            return () => this.socketService.off('combatUpdate', callback);
        });
    }

    onGameStarted(): Observable<unknown> {
        return new Observable((observer) => {
            const callback = (data: unknown) => {
                observer.next(data);
            };

            this.socketService.on('gameStarted', callback);

            return () => this.socketService.off('gameStarted', callback);
        });
    }
}
