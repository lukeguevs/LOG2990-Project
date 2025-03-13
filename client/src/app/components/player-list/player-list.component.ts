import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { Player } from '@common/interfaces';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-player-list',
    imports: [CommonModule],
    templateUrl: './player-list.component.html',
    styleUrl: './player-list.component.scss',
})
export class PlayerListComponent implements OnDestroy, OnInit {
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
    }

    ngOnDestroy() {
        this.subscription.unsubscribe();
    }
  
    isPlayerDisconnected(playerId: string): boolean {
      if (!this.remainingPlayers.length) return false;
      return !this.remainingPlayers.some((p) => p.id === playerId);
    }

    private trackPlayerChanges(): void {
        this.subscription.add(
            this.playerService.getPlayers().subscribe({
                next: (players) => {
                    this.initialPlayers = players;
                    this.remainingPlayers = players;
                },
            }),
        );

        this.subscription.add(
            this.turnService.getCurrentTurn().subscribe({
                next: (player) => {
                    this.currentTurn = player;
                }
            }),
        );

        this.subscription.add(
            this.turnService.getRemainingPlayers().subscribe({
                next: (players) => {
                    this.remainingPlayers = players;
                },
            }),
        );
    }
}
