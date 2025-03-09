import { Injectable } from '@angular/core';
import { ActiveGameEvents } from '@common/gateway-events';
import { SocketService } from '../socket/socket.service';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class GameOverService {
  private gameOverSubject = new BehaviorSubject<boolean>(false); 
  private winnerSubject = new BehaviorSubject<string | null>(null); 

  constructor(
    private socketService: SocketService,
  ) {
    this.listenForNoMorePlayers(); 
  }


  private listenForNoMorePlayers() {
    this.socketService.on<{ message: string }>(
      ActiveGameEvents.NoMorePlayers,
      (data) => {
        this.gameOverSubject.next(true);
      }
    );
    }
    
  getGameOverStatus() {
    return this.gameOverSubject.asObservable();
  }

  resetGameOverState() {
    this.gameOverSubject.next(false);
    this.winnerSubject.next(null);
  }
}
