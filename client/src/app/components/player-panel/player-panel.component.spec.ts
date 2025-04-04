import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { Directions } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { Player } from '@common/interfaces';
import { PlayerPanelComponent } from './player-panel.component';
import { Subject } from 'rxjs';
import { AVATARS } from '@common/avatar';
import { ActionService } from '@app/services/action/action.service';

describe('PlayerPanelComponent', () => {
    let component: PlayerPanelComponent;
    let fixture: ComponentFixture<PlayerPanelComponent>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockActionService: jasmine.SpyObj<ActionService>;
    let mockPlayer: Player;
    let inventorySubject: Subject<any>;
    let actionLeftSubject: Subject<boolean>;

    beforeEach(async () => {
        mockPlayer = {
            id: 'player-1',
            isHost: false,
            name: 'TestPlayer',
            avatar: 'test-avatar',
            stats: {
                life: 10,
                attack: 10,
                defense: 10,
                maxLife: 20,
                speed: 5,
                maxSpeed: 10,
            },
            lastDirection: Directions.RIGHT,
            position: { x: 5, y: 5 },
            victories: 2,
            escapeAttempts: 0,
        };

        inventorySubject = new Subject<any>();
        actionLeftSubject = new Subject<boolean>();

        mockPlayerService = jasmine.createSpyObj('PlayerService', ['getAvatarImagePath'], {
            player: mockPlayer,
            inventory$: inventorySubject.asObservable(),
        });
        mockSocketService = jasmine.createSpyObj('SocketService', ['on', 'off']);
        mockActionService = jasmine.createSpyObj('CombatService', [], {
            hasActionLeftSubject: actionLeftSubject,
        });

        await TestBed.configureTestingModule({
            imports: [PlayerPanelComponent],
            providers: [
                { provide: PlayerService, useValue: mockPlayerService },
                { provide: SocketService, useValue: mockSocketService },
                { provide: ActionService, useValue: mockActionService },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayerPanelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize player from PlayerService', () => {
        expect(component.player).toEqual(mockPlayer);
    });

    it('should register socket listeners on init', () => {
        expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.PlayerNextPosition, jasmine.any(Function));
        expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.TurnUpdate, jasmine.any(Function));
        expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.CombatUpdate, jasmine.any(Function));
    });

    it('should unregister socket listeners on destroy', () => {
        component.ngOnDestroy();
        expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerNextPosition);
        expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.TurnUpdate);
        expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.CombatUpdate);
    });

    it('should update player on PlayerNextPosition event for current player', () => {
        const triggerPlayerNextPosition = (player: Player) => {
            const handler = mockSocketService.on.calls.allArgs().find((args) => args[0] === ActiveGameEvents.PlayerNextPosition)?.[1];
            if (handler) handler({ player });
        };

        const updatedPlayer: Player = {
            ...mockPlayer,
            position: { x: 10, y: 10 },
            lastDirection: Directions.LEFT,
        };

        triggerPlayerNextPosition(updatedPlayer);
        expect(component.player).toEqual(updatedPlayer);
    });

    it('should not update player on PlayerNextPosition event for different player', () => {
        const triggerPlayerNextPosition = (player: Player) => {
            const handler = mockSocketService.on.calls.allArgs().find((args) => args[0] === ActiveGameEvents.PlayerNextPosition)?.[1];
            if (handler) handler({ player });
        };

        const differentPlayer: Player = {
            id: 'different-player',
            isHost: false,
            position: { x: 10, y: 10 },
        };

        const originalPlayer = component.player;
        triggerPlayerNextPosition(differentPlayer);
        expect(component.player).toBe(originalPlayer);
    });

    it('should reset player speed on TurnUpdate event for other player', () => {
        const triggerTurnUpdate = (player: Player) => {
            const handler = mockSocketService.on.calls.allArgs().find((args) => args[0] === ActiveGameEvents.TurnUpdate)?.[1];
            if (handler) handler({ player });
        };
        const otherPlayer: Player = {
            id: 'other-player',
            isHost: false,
        };
        if (component.player.stats) {
            component.player.stats.speed = 3;
        }
        triggerTurnUpdate(otherPlayer);
        expect(component.player.stats?.speed).toEqual(component.player.stats?.maxSpeed);
    });

    it('should not reset player speed on TurnUpdate event for same player', () => {
        const triggerTurnUpdate = (player: Player) => {
            const handler = mockSocketService.on.calls.allArgs().find((args) => args[0] === ActiveGameEvents.TurnUpdate)?.[1];
            if (handler) handler({ player });
        };
        if (component.player.stats) {
            component.player.stats.speed = 3;
        }
        const initialSpeed = component.player.stats?.speed;
        triggerTurnUpdate(mockPlayer);
        expect(component.player.stats?.speed).toEqual(initialSpeed);
    });

    it('should update player life on CombatUpdate event', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const triggerCombatUpdate = (data: any) => {
            const handler = mockSocketService.on.calls.allArgs().find((args) => args[0] === ActiveGameEvents.CombatUpdate)?.[1];
            if (handler) handler(data);
        };

        const combatUpdateData = {
            gameState: {
                players: [
                    {
                        id: 'player-1',
                        stats: {
                            life: 5,
                            maxLife: 20,
                        },
                    },
                ],
            },
        };

        triggerCombatUpdate(combatUpdateData);
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        expect(component.player.stats?.life).toEqual(5);
    });

    it('should reset player life to maxLife if life is negative on CombatUpdate event', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const triggerCombatUpdate = (data: any) => {
            const handler = mockSocketService.on.calls.allArgs().find((args) => args[0] === ActiveGameEvents.CombatUpdate)?.[1];
            if (handler) handler(data);
        };

        const combatUpdateData = {
            gameState: {
                players: [
                    {
                        id: 'player-1',
                        stats: {
                            life: -5,
                            maxLife: 20,
                        },
                    },
                ],
            },
        };

        triggerCombatUpdate(combatUpdateData);
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        expect(component.player.stats?.life).toEqual(20);
    });

    it('should update actionsLeft when combatService emits hasActionLeftSubject', () => {
        mockActionService.hasActionLeftSubject.next(true);
        expect(component.actionsLeft).toBe(1);

        mockActionService.hasActionLeftSubject.next(false);
        expect(component.actionsLeft).toBe(0);
    });

    it('should complete destroy$ on ngOnDestroy', () => {
        const destroySpy = spyOn(component['_destroy$'], 'next');
        const completeSpy = spyOn(component['_destroy$'], 'complete');

        component.ngOnDestroy();

        expect(destroySpy).toHaveBeenCalled();
        expect(completeSpy).toHaveBeenCalled();
    });

    it('should return the correct player avatar', () => {
        const expectedAvatar = AVATARS.find((avatar) => avatar.name === mockPlayer.avatar)?.image;
        expect(component.playerAvatar).toEqual(expectedAvatar);
    });
});
