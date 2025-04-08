import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { MAX_PLAYERS_2, MAX_PLAYERS_4, MAX_PLAYERS_6 } from '@common/constants.spec';
import { VirtualPlayerTypes } from '@common/enums';
import { GameRoomEvents } from '@common/gateway-events';
import { LockResponse, Player, RoomData } from '@common/interfaces';
import { LoadingPageComponent } from './loading-page.component';

describe('LoadingPageComponent', () => {
    let component: LoadingPageComponent;
    let fixture: ComponentFixture<LoadingPageComponent>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;
    let mockSocketService: jasmine.SpyObj<SocketService>;
    let mockAlertService: jasmine.SpyObj<AlertService>;
    let mockRouter: jasmine.SpyObj<Router>;

    beforeEach(async () => {
        mockPlayerService = jasmine.createSpyObj(
            'PlayerService',
            ['startGame', 'updateRoom', 'toggleLock', 'quitGame', 'addVirtualPlayer', 'kickPlayer'],
            {
                player: { isHost: true },
                roomId: '1234',
            },
        );

        mockSocketService = jasmine.createSpyObj('SocketService', ['on', 'disconnect', 'off']);
        mockAlertService = jasmine.createSpyObj('AlertService', ['alert']);
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);
        mockRouter.navigate.and.returnValue(Promise.resolve(true));
        await TestBed.configureTestingModule({
            imports: [PlayerCardComponent, LoadingPageComponent],
            providers: [
                { provide: PlayerService, useValue: mockPlayerService },
                { provide: SocketService, useValue: mockSocketService },
                { provide: Router, useValue: mockRouter },
                { provide: AlertService, useValue: mockAlertService },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LoadingPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should return correct grid columns format', () => {
        component.players = [{ id: '1' }, { id: '2' }] as Player[];
        component.maxPlayers = MAX_PLAYERS_6;
        expect(component.gridColumns).toBe('repeat(2, 1fr)');

        component.players = new Array(component.maxPlayers).fill({}) as Player[];
        expect(component.gridColumns).toBe('repeat(3, 1fr)');
    });

    it('should toggle lock state on calling onLock()', () => {
        component.isLocked = false;
        component.onLock();
        expect(mockPlayerService.toggleLock).toHaveBeenCalled();
    });

    it('should navigate to home and disconnect if roomId is empty on ngOnInit', fakeAsync(() => {
        Object.defineProperty(mockPlayerService, 'roomId', { get: () => '' });
        component.ngOnInit();
        tick();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
        expect(mockAlertService.alert).toHaveBeenCalled();
    }));

    it('should update isLocked and call checkLoadingState() when toggleLock event is received', () => {
        const lockResponse: LockResponse = { isLocked: true };
        spyOn(component, 'checkLoadingState');

        mockSocketService.on.calls.all().forEach((call) => {
            if (call.args[0] === 'toggleLock') {
                call.args[1](lockResponse);
            }
        });

        expect(component.isLocked).toBeTrue();
        expect(component.checkLoadingState).toHaveBeenCalled();
    });

    it('should update isLoading state correctly', () => {
        component.players = [{ id: '1' }] as Player[];
        component.maxPlayers = MAX_PLAYERS_4;
        component.isLocked = false;
        component.checkLoadingState();
        expect(component.isLoading).toBeTrue();

        component.isLocked = true;
        component.checkLoadingState();
        expect(component.isLoading).toBeFalse();
    });

    it('should update players list when kicking a player', () => {
        component.players = [{ id: '1' }, { id: '2' }] as Player[];
        component.onKick({ id: '1' } as Player);
        expect(mockPlayerService.kickPlayer).toHaveBeenCalledWith('1');
    });

    it('should listen to room updates and apply changes', () => {
        const roomData: RoomData = {
            mapId: 'test-map',
            playerMax: MAX_PLAYERS_4,
            playerMin: MAX_PLAYERS_2,
            players: [
                { id: '1', name: 'Simon' },
                { id: '2', name: 'Nicolas' },
            ] as Player[],
            selectedAvatars: new Map<string, string>([
                ['player1', 'Archer'],
                ['player2', 'Cubic'],
            ]),
            isLocked: true,
        };

        mockSocketService.on.and.callFake((event, callback) => {
            if (event === 'roomUpdateResponse') (callback as (data: RoomData) => void)(roomData);
        });

        mockSocketService.on.calls.allArgs().forEach(([event, callback]) => {
            if (event === 'roomUpdateResponse') callback(roomData);
        });

        expect(component.players.length).toBe(MAX_PLAYERS_2);
        expect(component.maxPlayers).toBe(MAX_PLAYERS_4);
        expect(component.minPlayers).toBe(MAX_PLAYERS_2);
        expect(component.isLocked).toBeTrue();
    });

    it('should toggle virtual player type selection', () => {
        expect(component.isVirtualPlayerTypeVisible).toBeFalsy();
        component.addVirtualPlayer();
        expect(component.isVirtualPlayerTypeVisible).toBeTruthy();
        component.addVirtualPlayer();
        expect(component.isVirtualPlayerTypeVisible).toBeFalsy();
    });

    it('should add a virtual player when choosing type', () => {
        component.players = [];
        component.maxPlayers = MAX_PLAYERS_4;
        component.onChooseVirtualPlayerType(VirtualPlayerTypes.Aggressive as VirtualPlayerTypes);
        expect(mockPlayerService.addVirtualPlayer).toHaveBeenCalledWith(VirtualPlayerTypes.Aggressive);
    });

    it('should call playerService.quitGame() when leaveGame() is called', () => {
        component.leaveGame();
        expect(mockPlayerService.quitGame).toHaveBeenCalled();
    });
    it('should call playerService.startGame() when startGame() is called', () => {
        component.startGame();
        expect(mockPlayerService.startGame).toHaveBeenCalled();
    });
    it('should handle startGame event', fakeAsync(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (component as any)['setupRoomUpdateListener']();
        mockSocketService.on.calls.allArgs().forEach(([event, callback]) => {
            if (event === GameRoomEvents.StartGame) callback(undefined);
        });
        tick();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/game']);
    }));
    it('should update loading dots using RxJS interval', fakeAsync(() => {
        component.ngOnInit();

        expect(component.loadingDots).toBe('');

        const INTERVAL = 500;
        tick(INTERVAL);
        fixture.detectChanges();
        expect(component.loadingDots).toBe('.');

        tick(INTERVAL);
        fixture.detectChanges();
        expect(component.loadingDots).toBe('..');

        tick(INTERVAL);
        fixture.detectChanges();
        expect(component.loadingDots).toBe('...');

        tick(INTERVAL);
        fixture.detectChanges();
        expect(component.loadingDots).toBe('');
        component.ngOnDestroy();
    }));
});
