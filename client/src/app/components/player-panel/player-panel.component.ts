import { Component, OnInit} from '@angular/core';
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
export class PlayerPanelComponent implements OnInit {

    players$!: Observable<Player[]>;
    players: Player[] = [];
    private playersSubscription!: Subscription;

    constructor(private playerService: PlayerService) {}

    ngOnInit(): void {
        this.playersSubscription = this.playerService.getPlayers().subscribe((players)=> {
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
