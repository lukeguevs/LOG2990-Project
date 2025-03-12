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

  initialPlayers: Player[];
  currentPlayers: Player[];
  currentTurn: Player | null ;

  constructor(
    private playerService: PlayerService,
    private turnService: TurnService,
  ) {}

  ngOnInit() {
    this.trackPlayerChanges();
  }

  private trackPlayerChanges(): void {
    this.playerService.getPlayers().subscribe((players) => {
      if (!this.initialPlayers) {
        this.initialPlayers = structuredClone(players);
      }
      console.log(this.initialPlayers);
      this.currentPlayers = players;
      console.log(this.currentPlayers);
    });
    this.turnService.getCurrentTurn().subscribe((player) => {
      this.currentTurn = player;
    })
  }

  isPlayerDisconnected(playerId: string): boolean {
    return !this.currentPlayers.some(p => p.id === playerId);
  }

}
