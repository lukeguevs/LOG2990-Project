import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CombatService } from '@app/services/combat/combat.service';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { FlagHolderPayload, Player } from '@common/interfaces';
import { Subscription } from 'rxjs';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { SocketService } from '@app/services/socket/socket.service';
import { CTFEvents } from '@common/gateway-events';
import { VirtualPlayerTypes } from '@common/enums';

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
    flagHolderId: string | undefined;

    constructor(
        private combatService: CombatService,
        private turnService: TurnService,
        private playerService: PlayerService,
        private gameModeService: GameModeService,
        private socketService: SocketService,
    ) {}

    ngOnInit() {
        this.trackPlayerChanges();
    }

    ngOnDestroy() {
        this.subscription.unsubscribe();
        this.socketService.off(CTFEvents.FlagTaken);
        this.socketService.off(CTFEvents.FlagDropped);
    }

    isPlayerDisconnected(playerId: string): boolean {
        if (!this.staticPlayers.length) return false;
        return this.disconnectedPlayers.some((p) => p.id === playerId);
    }

    isCtf() {
        return this.gameModeService.isCtf();
    }

    getTeamNumber(playerId: string) {
        return this.gameModeService.getTeamNumber(playerId);
    }

    isPartOfOwnTeam(playerId: string) {
        return this.gameModeService.isPartOfOwnTeam(playerId);
    }

    virtualPlayerType(player: Player) {
        if (player.type) {
            return player.type === VirtualPlayerTypes.Defensive ? 'DEF' : 'AGG';
        }
        return '---';
    }

    private trackPlayerChanges(): void {
        this.socketService.on<FlagHolderPayload>(CTFEvents.FlagTaken, (data) => {
            this.flagHolderId = data.flagHolder.id;
        });
        this.socketService.on(CTFEvents.FlagDropped, () => {
            this.flagHolderId = undefined;
        });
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
