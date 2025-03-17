import { Component, OnInit, OnDestroy } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { CommonModule } from '@angular/common';
import { Player, PlayerNextPosition, TurnUpdate } from '@common/interfaces';
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents } from '@common/gateway-events';
import { MAX_STAT } from '@common/constants';
import { CombatService } from '@app/services/combat/combat.service';
import { Subject, takeUntil } from 'rxjs';
import { IconPaths } from '@app/enums/player-panel-enums';
import { AVATARS } from '@common/avatar';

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
    constructor(
        private playerService: PlayerService,
        private socketService: SocketService,
        private combatService: CombatService,
    ) {}

    get maxLife() {
        return this.playerService.player.stats?.maxLife || MAX_STAT;
    }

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
            if (data.player.id !== this.player.id && this.player.stats && this.player.stats.maxSpeed) {
                this.player.stats.speed = this.player.stats.maxSpeed;
            }
        });
        // this.socketService.on<CombatAction>(ActiveGameEvents.CombatUpdate, (data) => {
        //     data.playerId;
        // });
        this.combatService.hasActionLeftSubject.pipe(takeUntil(this._destroy$)).subscribe((hasActionsLeft) => {
            this._actionsLeft = hasActionsLeft ? 1 : 0;
        });
    }
    ngOnDestroy(): void {
        this.socketService.off(ActiveGameEvents.PlayerNextPosition);
        this.socketService.off(ActiveGameEvents.TurnUpdate);
        this.socketService.off(ActiveGameEvents.CombatUpdate);
        this._destroy$.next();
        this._destroy$.complete();
    }
}
