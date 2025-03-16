import { Component, OnInit, OnDestroy } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { CommonModule } from '@angular/common';
import { Player, PlayerNextPosition, TurnUpdate } from '@common/interfaces';
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents } from '@common/gateway-events';
import { MAX_STAT } from '@common/constants';
import { IconPaths } from '@app/enums/player-panel-enums';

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
    constructor(
        private playerService: PlayerService,
        private socketService: SocketService,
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

    ngOnInit(): void {
        this._player = this.playerService.player;
        this.socketService.on<PlayerNextPosition>(ActiveGameEvents.PlayerNextPosition, (data) => {
            if (this.playerService.player.id === data.player.id) this._player = data.player;
        });
        this.socketService.on<TurnUpdate>(ActiveGameEvents.TurnUpdate, (data) => {
            if (data.player.id !== this.player.id && this.player.stats && this.player.stats.maxSpeed) {
                this.player.stats.speed = this.player.stats.maxSpeed;
            }
        });
    }
    ngOnDestroy(): void {
        this.socketService.off(ActiveGameEvents.PlayerNextPosition);
        this.socketService.off(ActiveGameEvents.TurnUpdate);
    }

    getAvatarImagePath(avatarName: string): string {
        return this.playerService.getAvatarImagePath(avatarName);
    }
}
