import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Avatar, avatars } from '@common/avatar';
import {AvatarIconComponent} from '@app/components/avatar-icon/avatar-icon.component';
import {CharacterStatsComponent} from '@app/components/character-stats/character-stats.component';
import { PlayerNameSelectionComponent } from '@app/components/player-name-selection/player-name-selection.component';
@Component({
    selector: 'app-stats-page',
    imports: [CommonModule, RouterLink, AvatarIconComponent, CharacterStatsComponent, PlayerNameSelectionComponent],
    standalone: true,
    templateUrl: './stats-page.component.html',
    styleUrl: './stats-page.component.scss',
})
export class StatsPageComponent {
    @Input() selectedAvatar:Avatar = avatars[0];
    avatars: Avatar[] = avatars;
    isValid: boolean = false;
    errorMessage: string = '';

    constructor(private router: Router) {}


    validateStats() {
        if (this.isValid) {
            this.router.navigate(['/loading']);
        }
    }


    onAvatarSelected(avatar: Avatar) {
        this.selectedAvatar = avatar; 
    }
}
