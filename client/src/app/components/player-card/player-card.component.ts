import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Player } from '@common/interfaces';
import { AVATARS } from '@common/avatar';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-player-card',
    templateUrl: './player-card.component.html',
    styleUrls: ['./player-card.component.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class PlayerCardComponent {
    @Input() player: Player;
    @Input() isPlayerHost: boolean;
    @Input() socketId: string | undefined;
    @Output() kick = new EventEmitter<void>();

    isConfirmationVisible: boolean = false;

    showConfirmation() {
        this.isConfirmationVisible = !this.isConfirmationVisible;
    }
    onConfirmKick() {
        this.kick.emit();
        this.isConfirmationVisible = false;
    }
    onCancelKick() {
        this.isConfirmationVisible = false;
    }
    getIcon() {
        const matchingAvatar = AVATARS.find((avatar) => avatar.name === this.player.avatar);
        return matchingAvatar ? matchingAvatar.image : undefined;
    }
    isCurrentUser(player: Player): boolean {
        return player.id === this.socketId;
    }
}
