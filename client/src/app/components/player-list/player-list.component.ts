import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { mockPlayers } from '@common/constants.spec';
import { Player } from '@common/interfaces';

@Component({
  selector: 'app-player-list',
  imports: [CommonModule],
  templateUrl: './player-list.component.html',
  styleUrl: './player-list.component.scss'
})
export class PlayerListComponent {

  initialPlayers: Player[] = mockPlayers;
  currentPlayers: Player[] = [];
  currentTurn: Player | null ;

  constructor(
    private playerService: PlayerService,
    private turnService: TurnService,
  ) {}

  ngOnInit() {
    this.loadPlayers();
    this.trackPlayerChanges();
  }

  private loadPlayers(): void {
    this.playerService.getPlayers().subscribe((players) => {
      this.initialPlayers = players;
      this.currentPlayers = [...this.initialPlayers];
    });
  }

  private trackPlayerChanges(): void {
    this.playerService.getPlayers().subscribe((players) => {
      this.currentPlayers = players;
    });
    this.turnService.getCurrentTurn().subscribe((player) => {
      this.currentTurn = player;
      console.log(player);
    })
  }

  isPlayerDisconnected(player: Player): boolean {
    return !this.currentPlayers.some(p => p.id === player.id);
  }

}
