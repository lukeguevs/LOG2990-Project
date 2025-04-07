import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { CombatService } from '@app/services/combat/combat.service';
import { AVATARS } from '@common/avatar';
import { BASE_STAT, ICE_DEBUFF, MAX_ESCAPE_ATTEMPTS, SNACKBAR_TIME } from '@common/constants';
import { MOCK_BOARD, MOCK_PLAYERS } from '@common/constants.spec';
import { BoardCell, Player } from '@common/interfaces';
import { of } from 'rxjs';
import { VsPopUpComponent } from './vs-pop-up.component';

fdescribe('VsPopUpComponent', () => {
    let component: VsPopUpComponent;
    let fixture: ComponentFixture<VsPopUpComponent>;
    let mockCombatService: jasmine.SpyObj<CombatService>;
    let mockActiveGridService: jasmine.SpyObj<ActiveGridService>;

    const mockBoard: BoardCell[][] = MOCK_BOARD;

    beforeEach(() => {
        const initiator = { ...MOCK_PLAYERS[0], stats: { ...MOCK_PLAYERS[0].stats } };
        const attacked = { ...MOCK_PLAYERS[1], stats: { ...MOCK_PLAYERS[1].stats } };
        mockCombatService = jasmine.createSpyObj('CombatService', ['getCombatWinner'], {
            combatInitiator: initiator,
            attackedPlayer: attacked,
            escapeAttemptsUpdated: of({ playerId: '1' }),
            diceRoll: of({ defenseRoll: 5, attackRoll: 6, defendingPlayerId: '1' }),
            combatUpdateData: {
                gameState: {
                    combat: {
                        attacker: '1',
                    },
                },
            },
        });
        mockCombatService.getCombatWinner.and.returnValue(of(initiator.id));

        mockActiveGridService = jasmine.createSpyObj('ActiveGridService', [], {
            grid$: of({ board: mockBoard }),
        });

        TestBed.configureTestingModule({
            imports: [VsPopUpComponent],
            providers: [
                { provide: CombatService, useValue: mockCombatService },
                { provide: ActiveGridService, useValue: mockActiveGridService },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(VsPopUpComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('initiateFight', () => {
        it('should initialize combat state and check ice tiles', () => {
            const icePlayer = {
                ...MOCK_PLAYERS[0],
                position: { x: 0, y: 1 },
                isIceApplied: undefined,
            };
            const normalPlayer = {
                ...MOCK_PLAYERS[1],
                position: { x: 1, y: 0 },
                isIceApplied: undefined,
            };

            Object.defineProperty(mockCombatService, 'combatInitiator', { get: () => icePlayer });
            Object.defineProperty(mockCombatService, 'attackedPlayer', { get: () => normalPlayer });

            component.initiateFight();

            expect(icePlayer.position.y).toBe(1);
            expect(normalPlayer.position.y).toBe(0);

            expect(icePlayer.isIceApplied).toBeTrue();
            expect(normalPlayer.isIceApplied).toBeFalse();
            expect(component.isVisible).toBeTrue();
        });

        it('should handle undefined players', () => {
            Object.defineProperty(mockCombatService, 'combatInitiator', { get: () => undefined });
            Object.defineProperty(mockCombatService, 'attackedPlayer', { get: () => undefined });

            component.initiateFight();

            expect(component.combatInitiator).toBeUndefined();
            expect(component.attackedPlayer).toBeUndefined();
            expect(component.isVisible).toBeTrue();
        });
    });

    describe('endFight', () => {
        beforeEach(() => {
            component.initiateFight();
        });
        it('should reset all combat state', fakeAsync(() => {
            component.endFight();
            tick(SNACKBAR_TIME);
            expect(component.combatInitiator).toBeUndefined();
            expect(component.attackedPlayer).toBeUndefined();
            expect(component.isVisible).toBeFalse();
            expect(component.initiatorDiceRoll).toBe('-');
            expect(component.attackedDiceRoll).toBe('-');
        }));

        it('should set combaInitior life to 0 if he loses', () => {
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            component['_winnerId'] = component.attackedPlayer!.id;
            component.endFight();
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            expect(component.combatInitiator!.stats!.life).toBe(0);
        });
    });

    describe('rolePlayer', () => {
        it('should return correct role for attacker', () => {
            const player = { id: '1' } as Player;
            expect(component.rolePlayer(player)).toBe('Attaquant:');
        });

        it('should return correct role for defender', () => {
            const player = { id: '2' } as Player;
            expect(component.rolePlayer(player)).toBe('Defenseur:');
        });

        it('should return empty string for undefined player', () => {
            expect(component.rolePlayer(undefined)).toBe('');
        });
    });

    describe('getAvatarIdleAnimation', () => {
        it('should return correct animation for known avatar', () => {
            const avatarName = 'Yang';
            const avatar = AVATARS.find((a) => a.name === avatarName);
            expect(avatar).toBeDefined();
            if (avatar) {
                expect(component.getAvatarIdleAnimation(avatarName)).toBe(avatar.idle);
            }
        });

        it('should return default animation for unknown avatar', () => {
            expect(component.getAvatarIdleAnimation(undefined)).toBe('assets/avatar_idle/archer.gif');
            expect(component.getAvatarIdleAnimation('unknown')).toBe('assets/avatar_idle/archer.gif');
        });
    });

    describe('isPlayerOnIceTile', () => {
        it('should return true for player on ice tile', () => {
            const player = { position: { x: 0, y: 1 } } as Player;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const result = (component as any).isPlayerOnIceTile(player);
            expect(result).toBeTrue();
        });

        it('should return false for player on normal tile', () => {
            const player = { position: { x: 0, y: 0 } } as Player;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const result = (component as any).isPlayerOnIceTile(player);
            expect(result).toBeFalse();
        });

        it('should return false for player with no position', () => {
            const player = {} as Player;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const result = (component as any).isPlayerOnIceTile(player);
            expect(result).toBeFalse();
        });
    });

    describe('updateEscapeAttempts', () => {
        beforeEach(() => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = undefined;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = undefined;
        });

        describe('when initiator tries to escape', () => {
            it('should decrement attacked player attempts when defined', () => {
                const initiator = { id: '1' } as Player;
                const attacked = { id: '2', escapeAttempts: MAX_ESCAPE_ATTEMPTS } as Player;

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any)._combatInitiator = initiator;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any)._attackedPlayer = attacked;

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any).updateEscapeAttempts('1');

                expect(attacked.escapeAttempts).toBe(1);
            });

            it('should initialize to MAX-1 when attacked player attempts undefined', () => {
                const initiator = { id: '1' } as Player;
                const attacked = { id: '2' } as Player;

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any)._combatInitiator = initiator;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any)._attackedPlayer = attacked;

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any).updateEscapeAttempts('1');

                expect(attacked.escapeAttempts).toBe(MAX_ESCAPE_ATTEMPTS - 1);
            });
        });

        describe('when attacked player tries to escape', () => {
            it('should decrement initiator attempts when defined', () => {
                const initiator = { id: '1', escapeAttempts: 2 } as Player;
                const attacked = { id: '2' } as Player;

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any)._combatInitiator = initiator;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any)._attackedPlayer = attacked;

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any).updateEscapeAttempts('2');

                expect(initiator.escapeAttempts).toBe(1);
            });

            it('should initialize to MAX-1 when initiator attempts undefined', () => {
                const initiator = { id: '1' } as Player;
                const attacked = { id: '2' } as Player;

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any)._combatInitiator = initiator;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any)._attackedPlayer = attacked;

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (component as any).updateEscapeAttempts('2');

                expect(initiator.escapeAttempts).toBe(MAX_ESCAPE_ATTEMPTS - 1);
            });
        });
    });

    describe('ngOnDestroy', () => {
        it('should unsubscribe from all subscriptions', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-non-null-assertion
            const spyGrid = spyOn((component as any).gridSubscription!, 'unsubscribe');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-non-null-assertion
            const spyEscape = spyOn((component as any).escapeAttemptsSubscription!, 'unsubscribe');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-non-null-assertion
            const spyDice = spyOn((component as any).diceRollSubscription!, 'unsubscribe');

            component.ngOnDestroy();

            expect(spyGrid).toHaveBeenCalled();
            expect(spyEscape).toHaveBeenCalled();
            expect(spyDice).toHaveBeenCalled();
        });
    });

    describe('getters', () => {
        it('should return correct background path', () => {
            expect(component.backgroundPath).toBe('/assets/fire-background.gif');
        });

        it('should return correct ice debuff path', () => {
            expect(component.iceDebuff).toBe('/assets/ice-debuff.gif');
        });

        it('should return current dice rolls', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._initiatorDiceRoll = 5;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedDiceRoll = 4;

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.initiatorDiceRoll).toBe(5);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.attackedDiceRoll).toBe(4);
        });
    });

    describe('handleDiceRoll', () => {
        it('should apply ICE_DEBUFF when combat initiator is on ice', () => {
            const initiator = {
                id: '1',
                isIceApplied: true,
                stats: { life: 6 },
            } as Player;
            const attacked = {
                id: '2',
                isIceApplied: false,
                stats: { life: 6 },
            } as Player;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = initiator;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = attacked;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
            (component as any).handleDiceRoll(5, 6, '1');

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.initiatorDiceRoll).toBe(6 + BASE_STAT - ICE_DEBUFF);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.attackedDiceRoll).toBe(5 + BASE_STAT);
        });

        it('should apply ICE_DEBUFF when attacked player is on ice', () => {
            const initiator = {
                id: '1',
                isIceApplied: false,
                stats: { life: 6 },
            } as Player;
            const attacked = {
                id: '2',
                isIceApplied: true,
                stats: { life: 6 },
            } as Player;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = initiator;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = attacked;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
            (component as any).handleDiceRoll(5, 6, '1');

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.initiatorDiceRoll).toBe(6 + BASE_STAT);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.attackedDiceRoll).toBe(5 + BASE_STAT - ICE_DEBUFF);
        });

        it('should reduce initiator life when attacked player wins', () => {
            const initiator = {
                id: '1',
                isIceApplied: false,
                stats: { life: 6 },
            } as Player;
            const attacked = {
                id: '2',
                isIceApplied: false,
                stats: { life: 6 },
            } as Player;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = initiator;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = attacked;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
            (component as any).handleDiceRoll(3, 5, '2');

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(initiator.stats?.life).toBe(6 - (5 - 3));
        });

        it('should reduce attackedPlayer life when initiator wins', () => {
            const initiator = {
                id: '1',
                isIceApplied: false,
                stats: { life: 6 },
            } as Player;
            const attacked = {
                id: '2',
                isIceApplied: false,
                stats: { life: 6 },
            } as Player;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = initiator;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = attacked;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
            (component as any).handleDiceRoll(3, 5, '1');

            expect(attacked.stats?.life).toBe(BASE_STAT);
        });
        it('should handle completely undefined state', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = undefined;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = undefined;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            expect(() => (component as any).handleDiceRoll(1, 1, '')).not.toThrow();
        });

        it('should handle missing stats with isIceApplied true', () => {
            const player = {
                id: '1',
                isIceApplied: true,
                stats: undefined,
            } as Player;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._combatInitiator = player;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (component as any)._attackedPlayer = player;

            // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
            (component as any).handleDiceRoll(1, 1, '1');

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.initiatorDiceRoll).toBe(1 + BASE_STAT - ICE_DEBUFF);
        });
    });
});
