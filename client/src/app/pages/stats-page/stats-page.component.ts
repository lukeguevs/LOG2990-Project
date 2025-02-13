import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarIconComponent } from '@app/components/avatar-icon/avatar-icon.component';
import { CharacterStatsComponent } from '@app/components/character-stats/character-stats.component';
import { PlayerNameSelectionComponent } from '@app/components/player-name-selection/player-name-selection.component';
import { Avatar, AVATARS } from '@common/avatar';
import { PlayerService } from '@app/services/player.service';
import { SocketService } from '@app/services/socket.service';
@Component({
    selector: 'app-stats-page',
    imports: [CommonModule, RouterLink, AvatarIconComponent, CharacterStatsComponent, PlayerNameSelectionComponent],
    standalone: true,
    templateUrl: './stats-page.component.html',
    styleUrl: './stats-page.component.scss',
})
export class StatsPageComponent implements OnInit {
    @Input() selectedAvatar: Avatar = AVATARS[0];
    selectedAvatars: string[] = [];
    avatars = AVATARS.map((avatar) => ({ ...avatar, isAvailable: true }));
    isValid: boolean = false;
    showUsernameInput: boolean = false;

    constructor(
        private playerService: PlayerService,
        private socketService: SocketService,
    ) {}

    ngOnInit(): void {
        this.setupRoomUpdateListener();
        this.playerService.updateAvatars().then(() => {
            this.selectedAvatar = AVATARS.find((avatar) => this.isAvailable(avatar)) || AVATARS[0];
            this.playerService.player.avatar = this.selectedAvatar.name;
        });
        this.playerService.selectedAvatarsSubject.subscribe((selectedAvatarArray) => {
            alert(1);
            this.avatars.forEach((avatar) => {
                avatar.isAvailable = !selectedAvatarArray.includes(avatar.name);
            });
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
    isAvailable(avatar: Avatar): boolean {
        const foundAvatar = this.avatars.find((a) => a.name === avatar.name);
        return foundAvatar ? foundAvatar.isAvailable : false;
    }
    private setupRoomUpdateListener() {
        this.socketService.on('avatarUpdate', (data: unknown) => {
            const updateData = data as { selectedAvatars: string[] };
            if (updateData && Array.isArray(updateData.selectedAvatars)) {
                this.updateAvatarsAvailability(updateData.selectedAvatars);
                this.selectFirstAvailableAvatar();
            }
        });
    }
    private updateAvatarsAvailability(selectedAvatars: string[]) {
        this.avatars.forEach((avatar) => {
            avatar.isAvailable = !selectedAvatars.includes(avatar.name);
        });
    }

    private selectFirstAvailableAvatar() {
        this.selectedAvatar = this.avatars.find((avatar) => avatar.isAvailable) || AVATARS[0];
        this.playerService.player.avatar = this.selectedAvatar.name;
    }
}
