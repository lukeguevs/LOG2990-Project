import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { CombatChoiceComponent } from '@app/components/combat-choice/combat-choice.component';
import { CombatService } from '@app/services/combat/combat.service';
import { AVATARS } from '@common/avatar';
import { Player } from '@common/interfaces';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-vs-pop-up',
    standalone: true,
    imports: [CommonModule, CombatChoiceComponent],
    templateUrl: './vs-pop-up.component.html',
    styleUrl: './vs-pop-up.component.scss',
})
export class VsPopUpComponent implements OnInit, OnDestroy {
    private readonly _fireBackgroundPath: string = '/assets/fire-background.gif';
    private _isVisible: boolean = false;
    private _combatInitiator?: Player;
    private _attackedPlayer?: Player;
    private _attackedDiceRoll: number | string = '-';
    private _initiatorDiceRoll: number | string = '-';
    private escapeAttemptsSubscription?: Subscription;
    private diceRollSubscription?: Subscription;

    constructor(private combatService: CombatService) {}

    get attackedDiceRoll(): number | string {
        return this._attackedDiceRoll;
    }
    get initiatorDiceRoll(): number | string {
        return this._initiatorDiceRoll;
    }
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

    private updateEscapeAttempts(playerId: string): void {
        if (this._combatInitiator?.id === playerId && this._attackedPlayer) {
            this._attackedPlayer.escapeAttempts = (this._attackedPlayer.escapeAttempts ?? 2) - 1;
        } else if (this._attackedPlayer?.id === playerId && this._combatInitiator) {
            this._combatInitiator.escapeAttempts = (this._combatInitiator.escapeAttempts ?? 2) - 1;
        }
    }

    private handleDiceRoll(defenseRoll: number, attackRoll: number, attackingPlayerId: string, defendingPlayerId: string): void {
        if (defenseRoll && attackRoll) {
            if (this._combatInitiator?.id === attackingPlayerId) {
                this._initiatorDiceRoll = attackRoll;
                this._attackedDiceRoll = defenseRoll;
            }

            if (this._attackedPlayer?.id === attackingPlayerId) {
                this._initiatorDiceRoll = defenseRoll;
                this._attackedDiceRoll = attackRoll;
            }
        }
    }

    initiateFight(): void {
        this._combatInitiator = this.combatService.combatInitiator;
        this._attackedPlayer = this.combatService.attackedPlayer;
        this._isVisible = true;
    }

    endFight() {
        this._combatInitiator = undefined;
        this._attackedPlayer = undefined;
        this._attackedDiceRoll = '-';
        this._initiatorDiceRoll = '-';
        this._isVisible = false;
    }

    getAvatarIdleAnimation(avatarName: string | undefined): string {
        if (avatarName) {
            const avatar = AVATARS.find((a) => a.name === avatarName);
            if (avatar) {
                return avatar.idle;
            }
        }
        return 'assets/avatar_idle/archer.gif';
    }

    ngOnInit(): void {
        console.log('JE SUIS CONSTRUIT WHAAAAT');

        this.escapeAttemptsSubscription = this.combatService.escapeAttemptsUpdated.subscribe(({ playerId }) => {
            this.updateEscapeAttempts(playerId);
        });

        this.diceRollSubscription = this.combatService.diceRoll.subscribe(({ defenseRoll, attackRoll, attackingPlayerId, defendingPlayerId }) => {
            this.handleDiceRoll(defenseRoll, attackRoll, attackingPlayerId, defendingPlayerId);
        });
    }

    ngOnDestroy(): void {
        console.log('g ete appele');
        this.escapeAttemptsSubscription?.unsubscribe();
        this.diceRollSubscription?.unsubscribe();
    }
}
