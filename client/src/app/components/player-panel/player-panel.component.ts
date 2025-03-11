import { Component, OnInit, OnDestroy } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { CommonModule } from '@angular/common';
import { Player } from '@common/interfaces';
import { Observable, Subscription } from 'rxjs';

@Component({
    selector: 'app-player-panel',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './player-panel.component.html',
    styleUrls: ['./player-panel.component.css'],
})
export class PlayerPanelComponent implements OnInit, OnDestroy {
    players$!: Observable<Player[]>;
    players: Player[] = [];
    private playersSubscription!: Subscription;
    bootsIcon: string = 'assets/player_pannel_icons/magic_boots.png';
    heartIcon: string = 'assets/player_pannel_icons/heart.png';
    shieldIcon: string = 'assets/player_pannel_icons/shield.png';
    swordIcon: string = 'assets/player_pannel_icons/sword.png';
    dice4Face: string = 'assets/4_face.png';
    dice6Face: string = 'assets/6_face.png';
    

    constructor(private playerService: PlayerService) {}

    ngOnInit(): void {
        this.playersSubscription = this.playerService.getPlayers().subscribe((players) => {
            this.players = players;
        });
    }
    ngOnDestroy(): void {
        if (this.playersSubscription) {
            this.playersSubscription.unsubscribe();
        }
    }
    
    getAvatarImagePath(avatarName: string): string {
    return this.playerService.getAvatarImagePath(avatarName);
  }
}
