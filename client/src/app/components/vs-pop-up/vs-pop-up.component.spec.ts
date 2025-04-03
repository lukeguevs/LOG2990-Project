import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CombatService } from '@app/services/combat/combat.service';
import { AVATARS } from '@common/avatar';
import { MOCK_PLAYERS } from '@common/constants.spec';
import { VsPopUpComponent } from './vs-pop-up.component';
import { of } from 'rxjs';

describe('VsPopUpComponent', () => {
    let component: VsPopUpComponent;
    let fixture: ComponentFixture<VsPopUpComponent>;
    let mockCombatService: jasmine.SpyObj<CombatService>;

    beforeEach(() => {
        mockCombatService = jasmine.createSpyObj('CombatService', [], {
            combatInitiator: MOCK_PLAYERS[0],
            attackedPlayer: MOCK_PLAYERS[1],
            escapeAttemptsUpdated: of({ playerId: '1' }),
            diceRoll: of({ defenseRoll: 5, attackRoll: 6, attackingPlayerId: '1', defendingPlayerId: '2' }),
        });

        TestBed.configureTestingModule({
            imports: [VsPopUpComponent],
            providers: [{ provide: CombatService, useValue: mockCombatService }],
        }).compileComponents();

        fixture = TestBed.createComponent(VsPopUpComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('initiateFight', () => {
        it('should initialize combatInitiator, attackedPlayer, and set isVisible to true', () => {
            component.initiateFight();

            expect(component.combatInitiator).toEqual(MOCK_PLAYERS[0]);
            expect(component.attackedPlayer).toEqual(MOCK_PLAYERS[1]);
            expect(component.isVisible).toBeTrue();
        });
    });

    describe('getAvatarIdleAnimation', () => {
        it('should return the correct animation for a known avatar', () => {
            const avatarName = 'Yang';
            const avatar = AVATARS.find((a) => a.name === avatarName);
            const undefinedAvatar = undefined;

            expect(avatar).toBeDefined();
            if (avatar) {
                const result = component.getAvatarIdleAnimation(avatarName);
                expect(result).toBe(avatar.idle);
            }

            expect(component.getAvatarIdleAnimation(undefinedAvatar)).toBe('assets/avatar_idle/archer.gif');
        });
        it('should return the archer animation gif for an unknown avatar', () => {
            const undefinedAvatar = undefined;
            expect(component.getAvatarIdleAnimation(undefinedAvatar)).toBe('assets/avatar_idle/archer.gif');
        });
    });

    describe('getter methods', () => {
        it('should return the correct background path', () => {
            expect(component.backgroundPath).toBe('../../../assets/fire-background.gif');
        });
    });
    describe('escape attempts handling', () => {
        it('should update escape attempts correctly for combat initiator', () => {
            const player1 = { id: '1', escapeAttempts: 2 };
            const player2 = { id: '2', escapeAttempts: 2 };
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = player1;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = player2;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any).updateEscapeAttempts('1');
            expect(player2.escapeAttempts).toBe(1);
        });

        it('should update escape attempts correctly for attacked player', () => {
            const player1 = { id: '1', escapeAttempts: 2 };
            const player2 = { id: '2', escapeAttempts: 2 };
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = player1;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = player2;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any).updateEscapeAttempts('2');
            expect(player1.escapeAttempts).toBe(1);
        });

        it('should update escape attempts when combat initiator has undefined escapeAttempts', () => {
            const player1 = { id: '1' };
            const player2 = { id: '2', escapeAttempts: 2 };
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = player1;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = player2;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any).updateEscapeAttempts('2');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect((component as any)._combatInitiator.escapeAttempts).toBe(1);
        });

        it('should update escape attempts when attacked player has undefined escapeAttempts', () => {
            const player1 = { id: '1', escapeAttempts: 2 };
            const player2 = { id: '2' };
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = player1;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = player2;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any).updateEscapeAttempts('1');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect((component as any)._attackedPlayer.escapeAttempts).toBe(1);
        });
    });

    describe('handleDiceRoll', () => {
        it('should update dice rolls correctly', () => {
            const player1 = { id: '1' };
            const player2 = { id: '2' };
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = player1;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = player2;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
            (component as any).handleDiceRoll(5, 6, '1', '2');
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.initiatorDiceRoll).toBe(6);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.attackedDiceRoll).toBe(5);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
            (component as any).handleDiceRoll(5, 6, '2', '1');
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.initiatorDiceRoll).toBe(5);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.attackedDiceRoll).toBe(6);
        });
    });

    it('should reset attributes on end fight', () => {
        component.endFight();
        expect(component.combatInitiator).toEqual(undefined);
        expect(component.attackedPlayer).toEqual(undefined);
        expect(component.isVisible).toEqual(false);
    });

    it('should unsubscribe on destroy', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-non-null-assertion
        const spyEscape = spyOn((component as any).escapeAttemptsSubscription!, 'unsubscribe');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-non-null-assertion
        const spyDice = spyOn((component as any).diceRollSubscription!, 'unsubscribe');

        component.ngOnDestroy();

        expect(spyEscape).toHaveBeenCalled();
        expect(spyDice).toHaveBeenCalled();
    });
});
