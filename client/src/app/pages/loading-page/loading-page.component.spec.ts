import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';
import { LockResponse } from '@app/interfaces/socket-responses';
import { PlayerService } from '@app/services/player.service';
import { SocketService } from '@app/services/socket.service';
import { MAX_PLAYER } from '@common/constants';
import { Player, RoomData, VirtualPlayerTypes } from '@common/interfaces';
import { LoadingPageComponent } from './loading-page.component';

const MAX_PLAYERS_2 = Array.from(MAX_PLAYER.entries())[0][1];
const MAX_PLAYERS_4 = Array.from(MAX_PLAYER.entries())[1][1];
const MAX_PLAYERS_6 = Array.from(MAX_PLAYER.entries())[2][1];

describe('LoadingPageComponent', () => {
    let component: LoadingPageComponent;
    let fixture: ComponentFixture<LoadingPageComponent>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;
    let mockSocketService: jasmine.SpyObj<SocketService>;

    beforeEach(async () => {
        mockPlayerService = jasmine.createSpyObj('PlayerService', ['toggleLock', 'quitGame', 'addVirtualPlayer', 'kickPlayer'], {
            player: { isHost: true },
            roomId: '1234',
        });

        mockSocketService = jasmine.createSpyObj('SocketService', ['on', 'off']);

        await TestBed.configureTestingModule({
            imports: [PlayerCardComponent, LoadingPageComponent],
            providers: [
                { provide: PlayerService, useValue: mockPlayerService },
                { provide: SocketService, useValue: mockSocketService },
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
            selectedAvatars: ['Archer', 'Cubic'],
            joiningList: [{ id: '3', name: 'Lucas' }] as Player[],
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
        component.onChooseVirtualPlayerType(VirtualPlayerTypes.AGRESSIVE as VirtualPlayerTypes);
        expect(mockPlayerService.addVirtualPlayer).toHaveBeenCalledWith(VirtualPlayerTypes.AGRESSIVE);
    });

    it('should call playerService.quitGame() when leaveGame() is called', () => {
        component.leaveGame();
        expect(mockPlayerService.quitGame).toHaveBeenCalled();
    });
});
