import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarIconComponent } from '@app/components/avatar-icon/avatar-icon.component';
import { CharacterStatsComponent } from '@app/components/character-stats/character-stats.component';
import { PlayerNameSelectionComponent } from '@app/components/player-name-selection/player-name-selection.component';
import { Avatar, AVATARS } from '@common/avatar';
@Component({
    selector: 'app-stats-page',
    imports: [CommonModule, RouterLink, AvatarIconComponent, CharacterStatsComponent, PlayerNameSelectionComponent],
    standalone: true,
    templateUrl: './stats-page.component.html',
    styleUrl: './stats-page.component.scss',
})
export class StatsPageComponent {
    @Input() selectedAvatar: Avatar = AVATARS[0];
    avatars: Avatar[] = AVATARS;
    isValid: boolean = false;
    showUsernameInput: boolean = false;
    errorMessage: string = '';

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
}
