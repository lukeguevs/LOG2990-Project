import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AvatarIconComponent } from '@app/components/avatar-icon/avatar-icon.component';
import { CharacterStatsComponent } from '@app/components/character-stats/character-stats.component';
import { PlayerNameSelectionComponent } from '@app/components/player-name-selection/player-name-selection.component';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { AVATARS, Avatar } from '@common/avatar';
import { StatsPageComponent } from './stats-page.component';

describe('StatsPageComponent', () => {
    let component: StatsPageComponent;
    let fixture: ComponentFixture<StatsPageComponent>;
    let MOCK_PLAYERService: jasmine.SpyObj<PlayerService>;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockRouter: jasmine.SpyObj<Router>;

    beforeEach(async () => {
        MOCK_PLAYERService = jasmine.createSpyObj('PlayerService', ['updateAvatars'], {
            player: { name: '', avatar: '' },
        });
        mockSocketService = jasmine.createSpyObj('SocketService', ['on', 'disconnect']);
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);
        mockRouter.navigate.and.returnValue(Promise.resolve(true));

        await TestBed.configureTestingModule({
            imports: [StatsPageComponent, AvatarIconComponent, CharacterStatsComponent, PlayerNameSelectionComponent],
            providers: [
                { provide: PlayerService, useValue: MOCK_PLAYERService },
                { provide: SocketService, useValue: mockSocketService },
                { provide: Router, useValue: mockRouter },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(StatsPageComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it('should setup room and update avatars when roomId is not empty and player name is empty', () => {
            Object.defineProperty(MOCK_PLAYERService, 'roomId', { get: () => '1234' });
            MOCK_PLAYERService.player.name = '';
            // eslint-disable-next-line  @typescript-eslint/no-explicit-any
            spyOn(component as any, 'setupRoomUpdateListener');
            spyOn(component, 'isAvailable').and.returnValue(false);
            component.ngOnInit();
            expect(component['setupRoomUpdateListener']).toHaveBeenCalled();
            expect(MOCK_PLAYERService.updateAvatars).toHaveBeenCalled();
            expect(component.selectedAvatar).toBe(AVATARS[0]);
            expect(MOCK_PLAYERService.player.avatar).toBe(AVATARS[0].name);
        });

        it('should navigate to home and disconnect when roomId is empty or player name is not empty', fakeAsync(() => {
            Object.defineProperty(MOCK_PLAYERService, 'roomId', { get: () => '' });
            MOCK_PLAYERService.player.name = 'Player';
            component.ngOnInit();
            tick();
            expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
            expect(mockSocketService.disconnect).toHaveBeenCalled();
        }));
    });

    it('should update isValid on onIsValidChange', () => {
        component.onIsValidChange(true);
        expect(component.isValid).toBeTrue();
    });

    it('should show username input when validateStats is called and isValid is true', () => {
        component.isValid = true;
        component.validateStats();
        expect(component.showUsernameInput).toBeTrue();
    });

    it('should update showUsernameInput on onUsernameVisibilityChange', () => {
        component.onUsernameVisibilityChange(false);
        expect(component.showUsernameInput).toBeFalse();
    });

    it('should update selectedAvatar on onAvatarSelected', () => {
        const testAvatar: Avatar = AVATARS[1];
        component.onAvatarSelected(testAvatar);
        expect(component.selectedAvatar).toBe(testAvatar);
    });

    describe('isAvailable', () => {
        it('should return true for available avatar', () => {
            const testAvatar = AVATARS[0];
            component.avatars[0].isAvailable = true;
            expect(component.isAvailable(testAvatar)).toBeTrue();
        });

        it('should return false for unavailable avatar', () => {
            const testAvatar = AVATARS[0];
            component.avatars[0].isAvailable = false;
            expect(component.isAvailable(testAvatar)).toBeFalse();
        });

        it('should return false when avatar is not found', () => {
            const nonExistentAvatar: Avatar = { name: 'NonExistent', image: 'nonexistent.png', icon: '', animation: '', idle: '' };
            expect(component.isAvailable(nonExistentAvatar)).toBeFalse();
        });
    });

    describe('setupRoomUpdateListener', () => {
        it('should update avatars availability and select first available avatar', () => {
            // eslint-disable-next-line  @typescript-eslint/no-explicit-any
            spyOn(component as any, 'updateAvatarsAvailability');
            // eslint-disable-next-line  @typescript-eslint/no-explicit-any
            spyOn(component as any, 'selectFirstAvailableAvatar');
            component['setupRoomUpdateListener']();
            const callback = mockSocketService.on.calls.mostRecent().args[1];
            callback({ selectedAvatars: ['Avatar1', 'Avatar2'] });
            expect(component['updateAvatarsAvailability']).toHaveBeenCalledWith(['Avatar1', 'Avatar2']);
            expect(component['selectFirstAvailableAvatar']).toHaveBeenCalled();
        });
    });

    describe('updateAvatarsAvailability', () => {
        it('should update avatars availability based on selected avatars', () => {
            component['updateAvatarsAvailability'](['IceWolf', 'Phoenix']);
            expect(component.avatars.find((a) => a.name === 'IceWolf')?.isAvailable).toBeFalse();
            expect(component.avatars.find((a) => a.name === 'Phoenix')?.isAvailable).toBeFalse();
            expect(component.avatars.find((a) => a.name !== 'IceWolf' && a.name !== 'Phoenix')?.isAvailable).toBeTrue();
        });
    });

    describe('selectFirstAvailableAvatar', () => {
        it('should select first available avatar and update player avatar', () => {
            component.avatars[0].isAvailable = false;
            component.avatars[1].isAvailable = true;
            component['selectFirstAvailableAvatar']();
            expect(component.selectedAvatar).toBe(component.avatars[1]);
            expect(MOCK_PLAYERService.player.avatar).toBe(component.avatars[1].name);
        });

        it('should select first avatar if no avatars are available', () => {
            component.avatars.forEach((a) => (a.isAvailable = false));
            component['selectFirstAvailableAvatar']();
            expect(component.selectedAvatar).toBe(AVATARS[0]);
            expect(MOCK_PLAYERService.player.avatar).toBe(AVATARS[0].name);
        });
    });
});
