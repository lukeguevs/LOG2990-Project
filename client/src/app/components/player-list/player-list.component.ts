import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CombatService } from '@app/services/combat/combat.service';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { Player } from '@common/interfaces';
import { Subscription } from 'rxjs';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { GameModes } from '@common/enums';

@Component({
    selector: 'app-player-list',
    imports: [CommonModule],
    templateUrl: './player-list.component.html',
    styleUrl: './player-list.component.scss',
    standalone: true,
})
export class PlayerListComponent implements OnDestroy, OnInit {
    staticPlayers: Player[] = [];
    disconnectedPlayers: Player[] = [];
    currentTurn: Player | undefined;
    subscription: Subscription = new Subscription();

    constructor(
        private combatService: CombatService,
        private turnService: TurnService,
        private playerService: PlayerService,
        private gameModeService: GameModeService,
    ) {}

    ngOnInit() {
        this.trackPlayerChanges();
    }

    ngOnDestroy() {
        this.subscription.unsubscribe();
    }

    isPlayerDisconnected(playerId: string): boolean {
        if (!this.staticPlayers.length) return false;
        return this.disconnectedPlayers.some((p) => p.id === playerId);
    }

    isCtf() {
        return this.gameModeService.gameMode === GameModes.CTF;
    }

    getTeamNumber(playerId: string) {
        return this.gameModeService.getTeamNumber(playerId);
    }

    isPartOfOwnTeam(playerId: string) {
        return this.gameModeService.isPartOfOwnTeam(playerId);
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
                next: (staticPlayers) => {
                    if (this.staticPlayers.length === 0) {
                        this.staticPlayers = [...staticPlayers];
                    }
                },
            }),
        );
        this.subscription.add(
            this.turnService.getQuittingPlayerId().subscribe((playerId) => {
                const player = this.staticPlayers.find((p) => p.id === playerId);
                if (player) {
                    this.disconnectedPlayers.push(player);
                }
            }),
        );

        this.subscription.add(
            this.combatService.getCombatWinner().subscribe((winnerId) => {
                const player = this.staticPlayers.find((p) => p.id === winnerId);
                if (player) {
                    player.victories = (player.victories ?? 0) + 1;
                    this.staticPlayers = [...this.staticPlayers];
                }
            }),
        );
    }
}
