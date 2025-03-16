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

    private readonly _fireBackgroundPath: string = '/assets/fire-background.gif';
    private _isVisible: boolean = false;
    private _combatInitiator?: Player;
    private _attackedPlayer?: Player;

    constructor(private combatService: CombatService) {}

    get backgroundPath(): string {
        return this._fireBackgroundPath;
    }

    get isVisible(): boolean {
        return this._isVisible;
    }

    get combatInitiator(): Player | undefined {
        return this._combatInitiator;
    }

    get attackedPlayer(): Player | undefined {
        return this._attackedPlayer;
    }

    initiateFight(): void {
        this._combatInitiator = this.combatService.combatInitiator;
        this._attackedPlayer = this.combatService.attackedPlayer;
        this._isVisible = true;
        setTimeout(() => {
            if (this.combatChoice) {
                this.combatChoice.isVisible = true;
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
