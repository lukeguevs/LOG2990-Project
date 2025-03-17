import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CombatService } from '@app/services/combat/combat.service';
import { AVATARS } from '@common/avatar';
import { MOCK_PLAYERS } from '@common/constants.spec';
import { VsPopUpComponent } from './vs-pop-up.component';

describe('VsPopUpComponent', () => {
    let component: VsPopUpComponent;
    let fixture: ComponentFixture<VsPopUpComponent>;
    let mockCombatService: jasmine.SpyObj<CombatService>;

    beforeEach(() => {
        mockCombatService = jasmine.createSpyObj('CombatService', [], {
            combatInitiator: MOCK_PLAYERS[0],
            attackedPlayer: MOCK_PLAYERS[1],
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

        it('should call startCombat on combatChoice after a short timeout', (done) => {
            const mockCombatChoiceComponent = jasmine.createSpyObj('CombatChoiceComponent', ['startCombat']);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any).combatChoice = mockCombatChoiceComponent;

            component.initiateFight();

            setTimeout(() => {
                expect(mockCombatChoiceComponent.startCombat).toHaveBeenCalled();
                done();
            }, 0);
        });

        it('should not throw error if combatChoice is undefined', (done) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any).combatChoice = undefined;

            expect(() => {
                component.initiateFight();
                setTimeout(done, 0);
            }).not.toThrow();
        });
    });

    describe('getAvatarIdleAnimation', () => {
        it('should return the correct animation for a known avatar', () => {
            const avatarName = 'Yang';
            const avatar = AVATARS.find((a) => a.name === avatarName);

            expect(avatar).toBeDefined();
            if (avatar) {
                const result = component.getAvatarIdleAnimation(avatarName);
                expect(result).toBe(avatar.idle);
            }
        });

        it('should return default animation if avatar name is not found', () => {
            const avatarName = 'nonexistentAvatar';
            const result = component.getAvatarIdleAnimation(avatarName);
            expect(result).toBe('assets/avatar_idle/archer.gif');
        });

        it('should return default animation if avatar name is undefined', () => {
            const result = component.getAvatarIdleAnimation(undefined);
            expect(result).toBe('assets/avatar_idle/archer.gif');
        });
    });

    describe('getter methods', () => {
        it('should return the correct background path', () => {
            expect(component.backgroundPath).toBe('/assets/fire-background.gif');
        });

        it('should return the correct visibility state', () => {
            expect(component.isVisible).toBeFalse();
            component.initiateFight();
            expect(component.isVisible).toBeTrue();
        });

        it('should return the correct combat initiator', () => {
            component.initiateFight();
            expect(component.combatInitiator).toEqual(MOCK_PLAYERS[0]);
        });

        it('should return the correct attacked player', () => {
            component.initiateFight();
            expect(component.attackedPlayer).toEqual(MOCK_PLAYERS[1]);
        });
    });
});
