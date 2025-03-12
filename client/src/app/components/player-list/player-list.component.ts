import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { Player } from '@common/interfaces';

@Component({
  selector: 'app-player-list',
  imports: [CommonModule],
  templateUrl: './player-list.component.html',
  styleUrl: './player-list.component.scss'
})
export class PlayerListComponent {

  initialPlayers: Player[] = [];
  remainingPlayers: Player[] = [];
  currentTurn: Player | undefined;

  constructor(
    private playerService: PlayerService,
    private turnService: TurnService,
  ) {}

  ngOnInit() {
    this.trackPlayerChanges();
  }

  private trackPlayerChanges(): void {
    
    this.playerService.getPlayers().subscribe({
      next: (players) => {
        this.initialPlayers = structuredClone(players);
      }
    });

    this.turnService.getCurrentTurn().subscribe({
        next: (player) => {
          this.currentTurn = player;
        },
        error: (err) => {
          console.error('Error fetching current turn:', err);
        }
      })

    
    this.turnService.getActivePlayers().subscribe({
      next: (players) => {
        this.remainingPlayers = structuredClone(players);
      }
    });
  }

  isPlayerDisconnected(playerId: string): boolean {
    if (!this.remainingPlayers.length) return false;
    return !this.remainingPlayers.some(p => p.id === playerId);
  }

}
