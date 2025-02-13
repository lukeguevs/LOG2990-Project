import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarIconComponent } from '@app/components/avatar-icon/avatar-icon.component';
import { CharacterStatsComponent } from '@app/components/character-stats/character-stats.component';
import { PlayerNameSelectionComponent } from '@app/components/player-name-selection/player-name-selection.component';
import { Avatar, AVATARS } from '@common/avatar';
import { PlayerService } from '@app/services/player.service';
@Component({
    selector: 'app-stats-page',
    imports: [CommonModule, RouterLink, AvatarIconComponent, CharacterStatsComponent, PlayerNameSelectionComponent],
    standalone: true,
    templateUrl: './stats-page.component.html',
    styleUrl: './stats-page.component.scss',
})
export class StatsPageComponent implements OnInit {
    @Input() selectedAvatar: Avatar = AVATARS[0];
    avatars: Avatar[] = AVATARS;
    isValid: boolean = false;
    showUsernameInput: boolean = false;

    constructor(private playerService: PlayerService) {}

    ngOnInit(): void {
        this.playerService.updateAvatars().then(() => {
            this.selectedAvatar = AVATARS.find((avatar) => this.isAvailable(avatar)) || AVATARS[0];
            this.playerService.player.avatar = this.selectedAvatar.name;
        });
    }

    onIsValidChange(isValid: boolean) {
        this.isValid = isValid;
    }
    validateStats() {
        if (this.isValid) {
            this.showUsernameInput = true;
        }
    }
    onUsernameVisibilityChange(isVisible: boolean) {
        this.showUsernameInput = isVisible;
    }

    onAvatarSelected(avatar: Avatar) {
        this.selectedAvatar = avatar;
    }

    isAvailable(avatar: Avatar) {
        // @ts-ignore
        return !this.playerService.selectedAvatars.includes(avatar.name);
    }
}
