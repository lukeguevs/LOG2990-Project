import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { IconPaths } from '@app/enums/player-panel-enums';
import { ActionService } from '@app/services/action/action.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { AVATARS } from '@common/avatar';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatUpdate, Item, Player, PlayerNextPosition, TurnUpdate } from '@common/interfaces';
import { Subject, Subscription, takeUntil } from 'rxjs';

@Component({
    selector: 'app-player-panel',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './player-panel.component.html',
    styleUrls: ['./player-panel.component.scss'],
})
export class PlayerPanelComponent implements OnInit, OnDestroy {
    private _player: Player;
    private _iconPaths = IconPaths;
    private _actionsLeft = 1;
    private _destroy$ = new Subject<void>();
    private _inventorySubscription: Subscription;
    inventory : Item[];
    constructor(
        private playerService: PlayerService,
        private socketService: SocketService,
        private actionService: ActionService,
    ) {}

    get iconPaths() {
        return this._iconPaths;
    }

    get player() {
        return this._player;
    }

    get actionsLeft() {
        return this._actionsLeft;
    }

    get playerAvatar() {
        return AVATARS.find((avatar) => {
            return this.playerService.avatar === avatar.name;
        })?.image;
    }
    ngOnInit(): void {
        this._player = { ...this.playerService.player };
        this.socketService.on<PlayerNextPosition>(ActiveGameEvents.PlayerNextPosition, (data) => {
            if (this.playerService.player.id === data.player.id) this._player = data.player;
        });
        this.socketService.on<TurnUpdate>(ActiveGameEvents.TurnUpdate, (data) => {
            if (data.player.id !== this._player.id && this._player.stats && this._player.stats.maxSpeed) {
                this._player.stats.speed = this._player.stats.maxSpeed;
            }
        });
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            const defeatedPlayer = data.gameState?.players.find((p) => p.id === this.player.id);
            if (defeatedPlayer && this._player.stats && defeatedPlayer.stats?.life) {
                if (defeatedPlayer.stats?.life < 0 && this._player.stats.maxLife) {
                    this._player.stats.life = this._player.stats.maxLife;
                } else {
                    this._player.stats.life = defeatedPlayer.stats?.life;
                }
            }
        });
        this.actionService.hasActionLeftSubject.pipe(takeUntil(this._destroy$)).subscribe((hasActionsLeft) => {
            this._actionsLeft = hasActionsLeft ? 1 : 0;
        });

        this._inventorySubscription = this.playerService.inventory$.subscribe((updatedInventory) => {
            console.log("INVENTORY");
            console.log(updatedInventory);
            this.inventory = updatedInventory;
        });
    }


    ngOnDestroy(): void {
        if (this._inventorySubscription) {
            this._inventorySubscription.unsubscribe();
        }
        this.socketService.off(ActiveGameEvents.PlayerNextPosition);
        this.socketService.off(ActiveGameEvents.TurnUpdate);
        this.socketService.off(ActiveGameEvents.CombatUpdate);
        this._destroy$.next();
        this._destroy$.complete();
    }
}
