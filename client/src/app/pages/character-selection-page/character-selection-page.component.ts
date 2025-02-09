import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Avatar, avatars } from '@common/avatar';
import {AvatarIconComponent} from '@app/components/avatar-icon/avatar-icon.component';

@Component({
    selector: 'app-character-selection-page',
    imports: [RouterLink,AvatarIconComponent],
    standalone: true,
    templateUrl: './character-selection-page.component.html',
    styleUrl: './character-selection-page.component.scss',
})
export class CharacterSelectionPageComponent {
    avatars: Avatar[] = avatars;
    selectedAvatar: Avatar;
}
