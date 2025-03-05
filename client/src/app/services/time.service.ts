import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket.service';
import { PlayerService } from '@app/services/player.service';
import { GameRoomEvents } from '@common/gateway-events';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TimeService {
  private time$ = new BehaviorSubject<number>(0);

  constructor(private socketService: SocketService, private playerService: PlayerService) {
    this.setupListeners();
  }

  startTimer(startValue: number = 30) {
    const roomId = this.playerService.roomId;
    if (roomId) {
      this.socketService.sendMessage(GameRoomEvents.StartTimer, { roomId, startValue });
    }
  }

  stopTimer() {
    const roomId = this.playerService.roomId;
    if (roomId) {
      this.socketService.sendMessage(GameRoomEvents.StopTimer, { roomId });
    }
  }

  getTimeObservable(): Observable<number> {
    return this.time$.asObservable();
  }

  private setupListeners() {
    this.socketService.on<{ roomId: string; timeLeft: number }>(GameRoomEvents.TimerUpdate, (data) => {
      this.time$.next(data.timeLeft);
    });

    this.socketService.on<{ roomId: string; message: string }>(GameRoomEvents.TimerEnd, (data) => {
      alert(data.message);
    });
  }
}
