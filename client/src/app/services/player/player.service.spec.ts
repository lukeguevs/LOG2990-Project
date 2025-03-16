import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AlertService } from '@app/services/alert/alert.service';
import { SocketService } from '@app/services/socket/socket.service';
import { VirtualPlayerTypes } from '@common/enums';
import { GameRoomEvents } from '@common/gateway-events';
import { HttpMessage } from '@common/http-message';
import { RoomData, SocketResponse } from '@common/interfaces';
import { of, Subject } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PlayerService } from './player.service';
import { AVATARS } from '@common/avatar';
import { MAX_PLAYERS_2, MAX_PLAYERS_4, mockPlayers } from '@common/constants.spec';

describe('PlayerService', () => {
    let service: PlayerService;
    let socketServiceMock: jasmine.SpyObj<SocketService>;
    let alertServiceMock: jasmine.SpyObj<AlertService>;
    let routerMock: jasmine.SpyObj<Router>;
    let httpMock: HttpTestingController;

    const roomId = 'room1';
    const players = [
        { id: 'player1', name: 'Player 1', avatar: 'avatar1', isHost: false },
        { id: 'player2', name: 'Player 2', avatar: 'avatar2', isHost: false },
    ];

    beforeEach(() => {
        socketServiceMock = jasmine.createSpyObj('SocketService', ['sendMessage', 'isConnected', 'on', 'off', 'getSocketId', 'disconnect']);
        socketServiceMock.isConnected.and.returnValue(new Subject<boolean>());
        alertServiceMock = jasmine.createSpyObj('AlertService', ['alert']);
        routerMock = jasmine.createSpyObj('Router', ['navigate']);
        routerMock.navigate.and.returnValue(Promise.resolve(true));

        TestBed.configureTestingModule({
            providers: [
                PlayerService,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: SocketService, useValue: socketServiceMock },
                { provide: AlertService, useValue: alertServiceMock },
                { provide: Router, useValue: routerMock },
            ],
        });

        service = TestBed.inject(PlayerService);
        httpMock = TestBed.inject(HttpTestingController);
        service.roomId = roomId;
    });

    afterEach(() => {
        httpMock.verify();
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function setupHttpMock(url: string, method: string, response: any, status: number = HttpMessage.OK) {
        const req = httpMock.expectOne(url);
        expect(req.request.method).toBe(method);
        req.flush(response, { status, statusText: '' });
        tick();
    }

    it('should be created', fakeAsync(() => {
        expect(service).toBeTruthy();
        tick();
        expect(socketServiceMock.isConnected).toHaveBeenCalled();
    }));

    it('should validate room ID', fakeAsync(() => {
        service.validateRoomId().then((result) => {
            expect(result).toBe(roomId);
        });

        setupHttpMock(`${environment.serverUrl}/game-room/validate/${roomId}`, 'GET', {});
    }));

    it('should handle error when validating room ID', fakeAsync(() => {
        const errorMessage = 'Room not found';

        service.validateRoomId(roomId).catch((error) => {
            expect(error.status).toBe(HttpMessage.NOT_FOUND);
            expect(alertServiceMock.alert).toHaveBeenCalledWith(errorMessage);
        });

        setupHttpMock(`${environment.serverUrl}/game-room/validate/${roomId}`, 'GET', { message: errorMessage }, HttpMessage.NOT_FOUND);
    }));

    it('should select avatar', fakeAsync(() => {
        service.player = players[0];

        service.selectAvatar();

        setupHttpMock(`${environment.serverUrl}/game-room/selectAvatar`, 'POST', { player: players[0] });

        expect(service.player).toEqual(players[0]);
        expect(routerMock.navigate).toHaveBeenCalledWith(['/loading/', roomId]);
    }));

    it('should handle error when selecting avatar', fakeAsync(() => {
        const errorMessage = 'Avatar already selected';

        service.selectAvatar();

        setupHttpMock(`${environment.serverUrl}/game-room/selectAvatar`, 'POST', { message: errorMessage }, HttpMessage.BAD_REQUEST);

        expect(alertServiceMock.alert).toHaveBeenCalledWith(errorMessage);
    }));

    it('should create game', fakeAsync(() => {
        const gameId = 'game1';

        service.createGame(gameId);

        setupHttpMock(`${environment.serverUrl}/game-room/create`, 'POST', { roomId });

        expect(service.roomId).toBe(roomId);
        expect(routerMock.navigate).toHaveBeenCalledWith(['/stats/', roomId]);
    }));

    it('should handle error when creating game', fakeAsync(() => {
        const gameId = 'game1';
        const errorMessage = 'Game creation failed';

        service.createGame(gameId);

        setupHttpMock(`${environment.serverUrl}/game-room/create`, 'POST', { message: errorMessage }, HttpMessage.BAD_REQUEST);

        expect(alertServiceMock.alert).toHaveBeenCalledWith(errorMessage);
    }));

    it('should update room', () => {
        service.updateRoom();
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.RoomUpdate, { roomId });
    });

    it('should update avatars', () => {
        service.updateAvatars();
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.AvatarUpdate, { roomId });
    });

    it('should kick player', () => {
        const player = 'player1';
        service.kickPlayer(player);
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.KickPlayer, { player, roomId });
    });

    it('should join game', () => {
        service.joinGame(roomId, true);
        expect(service.player.isHost).toBe(true);
        expect(service.roomId).toBe(roomId);
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.JoinGame, { roomId });
    });

    it('should start game', () => {
        service.startGame();
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.StartGame, { roomId });
    });

    it('should quit game', () => {
        service.quitGame();
        expect(socketServiceMock.disconnect).toHaveBeenCalled();
    });

    it('should add virtual player', () => {
        service.addVirtualPlayer(VirtualPlayerTypes.DEFENSIVE);
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.AddVirtualPlayer, {
            roomId,
            type: VirtualPlayerTypes.DEFENSIVE,
        });
    });

    it('should toggle lock', () => {
        service.toggleLock();
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.ToggleLock, { roomId: 'room1' });
    });

    it('should navigate to home and alert when disconnected with roomId', fakeAsync(() => {
        const alertMessage = 'Vous avez quitté la partie';

        socketServiceMock.isConnected.and.returnValue(of(false));
        service['setupListeners']();

        tick();
        expect(service.roomId).toBe('');
        expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
        expect(alertServiceMock.alert).toHaveBeenCalledWith(alertMessage);
    }));

    it('should set playerId if socket connects', fakeAsync(() => {
        socketServiceMock.isConnected.and.returnValue(of(true));
        socketServiceMock.getSocketId.and.returnValue('id1');
        service['setupListeners']();

        tick();
        expect(service.player.id).toBe('id1');
    }));

    it('should handle KickUpdate event', fakeAsync(() => {
        const kickMessage = 'You have been kicked from the game';
        const kickData: SocketResponse = { message: kickMessage, success: true };

        service['setupListeners']();
        socketServiceMock.on.calls.argsFor(0)[1](kickData);

        tick();
        expect(service.roomId).toBe('');
        expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
        expect(alertServiceMock.alert).toHaveBeenCalledWith(kickMessage);
    }));

    it('should get players', fakeAsync(() => {
        service.getPlayers().subscribe((result) => {
            expect(result).toEqual(players);
        });

        setupHttpMock(`${environment.serverUrl}/game-room/${roomId}/players`, 'GET', players);
    }));

    it('should return an empty array if roomId is not set', fakeAsync(() => {
        service.roomId = '';

        service.getPlayers().subscribe((result) => {
            expect(result).toEqual([]);
        });

        tick();
    }));
    describe('getAvatarImagePath', () => {
        it('should return the correct image path for an existing avatar', () => {
            const existingAvatar = AVATARS[0];
            const result = service.getAvatarImagePath(existingAvatar.name);
            expect(result).toBe(existingAvatar.image);
        });

        it('should return the default image path for a non-existing avatar', () => {
            const nonExistingAvatarName = 'NonExistingAvatar';
            const result = service.getAvatarImagePath(nonExistingAvatarName);
            expect(result).toBe('assets/avatar_png/yang.png');
        });

        it('should return the default image path for an empty avatar name', () => {
            const result = service.getAvatarImagePath('');
            expect(result).toBe('assets/avatar_png/yang.png');
        });
    });
    it('should update the player', () => {
        service.player = mockPlayers[0];
        const roomData: RoomData = {
            mapId: 'test-map',
            playerMax: MAX_PLAYERS_4,
            playerMin: MAX_PLAYERS_2,
            players: [mockPlayers[0]],
            selectedAvatars: [],
            isLocked: true,
        };
        socketServiceMock.on.and.callFake((event, callback) => {
            if (event === 'roomUpdateResponse') (callback as (data: RoomData) => void)(roomData);
        });

        socketServiceMock.on.calls.allArgs().forEach(([event, callback]) => {
            if (event === 'roomUpdateResponse') callback(roomData);
        });

        expect(service.player).toEqual(mockPlayers[0]);
    });
    it('should call setupListeners when createGame is called and isInitialized is false', fakeAsync(() => {
        service['isInitialized'] = false;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const setupListenersSpy = spyOn(service as any, 'setupListeners');
        service.createGame('game1');
        setupHttpMock(`${environment.serverUrl}/game-room/create`, 'POST', { roomId });
        expect(setupListenersSpy).toHaveBeenCalled();
    }));
    it('should call setupListeners when validateRoomId is called and isInitialized is false', fakeAsync(() => {
        service['isInitialized'] = false;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const setupListenersSpy = spyOn(service as any, 'setupListeners');
        service.validateRoomId().then(() => {
            expect(setupListenersSpy).toHaveBeenCalled(); // Ensure setupListeners is called
        });
        setupHttpMock(`${environment.serverUrl}/game-room/validate/${roomId}`, 'GET', {});
    }));
});
