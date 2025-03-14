import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CombatService } from '@app/services/combat/combat.service';
import { AVATARS } from '@common/avatar';
import { Player } from '@common/interfaces';

@Component({
    selector: 'app-vs-pop-up',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './vs-pop-up.component.html',
    styleUrl: './vs-pop-up.component.scss',
})
export class VsPopUpComponent {
    fireBackgroundPath: string = '/assets/fire-background.gif';
    isVisible: boolean = false;
    combatInitiater: Player | undefined;
    attackedPlayer: Player | undefined;

    constructor(private combatService: CombatService) {}

    initiateFight() {
        this.combatInitiater = this.combatService.combatInitiater;
        this.attackedPlayer = this.combatService.attackedPlayer;
        console.log(this.combatInitiater);
        console.log(this.attackedPlayer);

        this.isVisible = true;
    }
    getAvatarAnimation(avatarName: string | undefined): string {
        if (avatarName) {
            const avatar = AVATARS.find((a) => a.name === avatarName);
            if (avatar) {
                return avatar.animation;
            }
        }

        return 'assets/avatar_gif/archer.gif';
    }
}
