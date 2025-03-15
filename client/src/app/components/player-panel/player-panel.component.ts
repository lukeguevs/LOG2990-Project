import { Component, OnInit, OnDestroy } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { CommonModule } from '@angular/common';
import { Player, PlayerNextPosition, TurnUpdate } from '@common/interfaces';
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents } from '@common/gateway-events';
import { MAX_STAT } from '@common/constants';

@Component({
    selector: 'app-player-panel',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './player-panel.component.html',
    styleUrls: ['./player-panel.component.scss'],
})
export class PlayerPanelComponent implements OnInit, OnDestroy {
    player: Player;
    bootsIcon: string = 'assets/player_pannel_icons/magic_boots.png';
    heartIcon: string = 'assets/player_pannel_icons/heart.png';
    shieldIcon: string = 'assets/player_pannel_icons/shield.png';
    swordIcon: string = 'assets/player_pannel_icons/sword.png';
    dice4Face: string = 'assets/4_face.png';
    dice6Face: string = 'assets/6_face.png';
    constructor(
        private playerService: PlayerService,
        private socketService: SocketService,
    ) {}

    get maxLife() {
        return this.playerService.player.stats?.maxLife || MAX_STAT;
    }

    ngOnInit(): void {
        this.player = this.playerService.player;
        this.socketService.on<PlayerNextPosition>(ActiveGameEvents.PlayerNextPosition, (data) => {
            if (this.playerService.player.id === data.player.id) this.player = data.player;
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
