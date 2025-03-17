import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { mockPlayers } from '@common/constants.spec';
import { Player } from '@common/interfaces';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-player-list',
    imports: [CommonModule],
    templateUrl: './player-list.component.html',
    styleUrl: './player-list.component.scss',
    standalone: true,
})
export class PlayerListComponent implements OnDestroy, OnInit {
    players: Player[] = mockPlayers;
    disconnectedPlayers: Player[] = [];
    currentTurn: Player | undefined;
    subscription: Subscription = new Subscription();

    constructor(
        private turnService: TurnService,
        private playerService: PlayerService,
    ) {}

    ngOnInit() {
        this.trackPlayerChanges();
    }

    ngOnDestroy() {
        this.subscription.unsubscribe();
    }

    isPlayerDisconnected(playerId: string): boolean {
        if (!this.players.length) return false;
        return this.disconnectedPlayers.some((p) => p.id === playerId);
    }

    private trackPlayerChanges(): void {
        this.subscription.add(
            this.turnService.getCurrentTurn().subscribe({
                next: (player) => {
                    this.currentTurn = player;
                },
            }),
        );
        this.subscription.add(
            this.playerService.getPlayers().subscribe({
                next: (players) => {
                    if (this.players.length === 0) {
                        this.players = [...players];
                    }
                },
            }),
        );
        this.subscription.add(
            this.turnService.getQuittingPlayerId().subscribe((playerId) => {
                const player = this.players.find((p) => p.id === playerId);
                if (player) {
                    this.disconnectedPlayers.push(player);
                }
            }),
        );
    }
}
