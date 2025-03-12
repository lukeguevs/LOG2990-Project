import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { Player } from '@common/interfaces';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-player-list',
  imports: [CommonModule],
  templateUrl: './player-list.component.html',
  styleUrl: './player-list.component.scss'
})
export class PlayerListComponent implements OnDestroy { 

  initialPlayers: Player[] = [];
  remainingPlayers: Player[] = [];
  currentTurn: Player | undefined;
  subscription: Subscription = new Subscription();

  constructor(
    private playerService: PlayerService,
    private turnService: TurnService,
  ) {}

  ngOnInit() {
    this.trackPlayerChanges();
    console.log(this.remainingPlayers);
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  private trackPlayerChanges(): void {
    
    this.subscription.add(this.playerService.getPlayers().subscribe({
      next: (players) => {
        this.initialPlayers = structuredClone(players);
        this.remainingPlayers = structuredClone(players);
      }
    }));

    this.subscription.add(this.turnService.getCurrentTurn().subscribe({
      next: (player) => {
        this.currentTurn = player;
      },
      error: (err) => {
        console.error('Error fetching current turn:', err);
      }
    }));

    
    this.subscription.add(this.turnService.getActivePlayers().subscribe({
      next: (players) => {
        this.remainingPlayers = structuredClone(players);
      }
    }));
  }

  isPlayerDisconnected(playerId: string): boolean {
    if (!this.remainingPlayers.length) return false;
    return !this.remainingPlayers.some(p => p.id === playerId);
  }

}
