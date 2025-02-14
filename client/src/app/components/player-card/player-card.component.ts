import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Player } from '@common/interfaces';
import { AVATARS } from '@common/avatar';
import { CommonModule } from '@angular/common';
import { PlayerService } from '@app/services/player.service';

@Component({
    selector: 'app-player-card',
    templateUrl: './player-card.component.html',
    styleUrls: ['./player-card.component.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class PlayerCardComponent {
    @Input() player: Player;
    @Output() kick = new EventEmitter<Player>();

    isConfirmationVisible: boolean = false;

    constructor(private playerService: PlayerService) {}

    showConfirmation() {
        this.isConfirmationVisible = !this.isConfirmationVisible;
    }
    onConfirmKick(player: Player) {
        this.kick.emit(player);
        this.isConfirmationVisible = false;
    }
    onCancelKick() {
        this.isConfirmationVisible = false;
    }
    getIcon() {
        const matchingAvatar = AVATARS.find((avatar) => avatar.name === this.player.avatar);
        return matchingAvatar ? matchingAvatar.image : undefined;
    }
    isHost() {
        return this.playerService.player.host;
    }
    isCurrentUser() {
        return this.player.name === this.playerService.player.name;
    }
}
