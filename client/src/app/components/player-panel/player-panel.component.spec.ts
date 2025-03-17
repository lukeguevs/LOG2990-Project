import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { MAX_STAT } from '@common/constants';
import { Directions } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { Player } from '@common/interfaces';
import { PlayerPanelComponent } from './player-panel.component';

describe('PlayerPanelComponent', () => {
    let component: PlayerPanelComponent;
    let fixture: ComponentFixture<PlayerPanelComponent>;
    let MOCK_PLAYERService: jasmine.SpyObj<PlayerService>;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockPlayer: Player;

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

        MOCK_PLAYERService = jasmine.createSpyObj('PlayerService', ['getAvatarImagePath'], {
            player: mockPlayer,
        });
        mockSocketService = jasmine.createSpyObj('SocketService', ['on', 'off']);

        await TestBed.configureTestingModule({
            imports: [PlayerPanelComponent],
            providers: [
                { provide: PlayerService, useValue: MOCK_PLAYERService },
                { provide: SocketService, useValue: mockSocketService },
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
    });

    it('should unregister socket listeners on destroy', () => {
        component.ngOnDestroy();
        expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerNextPosition);
        expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.TurnUpdate);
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

    it('should return correct maxLife value', () => {
        if (mockPlayer.stats && mockPlayer.stats.maxLife) expect(component.maxLife).toEqual(mockPlayer.stats?.maxLife);
    });

    it('should return MAX_STAT when maxLife is not defined', () => {
        MOCK_PLAYERService.player = mockPlayer;
        if (MOCK_PLAYERService.player.stats) MOCK_PLAYERService.player.stats.maxLife = undefined;

        fixture.detectChanges();

        expect(component.maxLife).toEqual(MAX_STAT);
    });

    it('should get avatar image path from playerService', () => {
        const avatarName = 'test-avatar';
        MOCK_PLAYERService.getAvatarImagePath.and.returnValue('path/to/avatar.png');

        const result = component.getAvatarImagePath(avatarName);

        expect(MOCK_PLAYERService.getAvatarImagePath).toHaveBeenCalledWith(avatarName);
        expect(result).toBe('path/to/avatar.png');
    });
});
