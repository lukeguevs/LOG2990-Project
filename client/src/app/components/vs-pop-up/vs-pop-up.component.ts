import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { CombatChoiceComponent } from '@app/components/combat-choice/combat-choice.component';
import { CombatService } from '@app/services/combat/combat.service';
import { AVATARS } from '@common/avatar';
import { Player } from '@common/interfaces';

@Component({
    selector: 'app-vs-pop-up',
    standalone: true,
    imports: [CommonModule, CombatChoiceComponent],
    templateUrl: './vs-pop-up.component.html',
    styleUrl: './vs-pop-up.component.scss',
})
export class VsPopUpComponent {
    @ViewChild(CombatChoiceComponent) private combatChoice!: CombatChoiceComponent;

    private fireBackgroundPath: string = '/assets/fire-background.gif';
    private isVisible: boolean = false;
    private combatInitiater?: Player;
    private attackedPlayer?: Player;

    constructor(private combatService: CombatService) {}

    get backgroundPath(): string {
        return this.fireBackgroundPath;
    }

    get visible(): boolean {
        return this.isVisible;
    }

    get initiater(): Player | undefined {
        return this.combatInitiater;
    }

    get opponent(): Player | undefined {
        return this.attackedPlayer;
    }

    initiateFight(): void {
        this.combatInitiater = this.combatService.combatInitiater;
        this.attackedPlayer = this.combatService.attackedPlayer;
        this.isVisible = true;
        setTimeout(() => {
            if (this.combatChoice) {
                this.combatChoice.visible = true;
            } else {
                console.error("CombatChoiceComponent n'est pas encore chargé.");
            }
        }, 0);
        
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
