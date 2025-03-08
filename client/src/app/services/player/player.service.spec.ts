import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AlertService } from '@app/services/alert/alert.service';
import { SocketService } from '@app/services/socket/socket.service';
import { VirtualPlayerTypes } from '@common/enums';
import { GameRoomEvents } from '@common/gateway-events';
import { HttpMessage } from '@common/http-message';
import { SocketResponse } from '@common/interfaces';
import { of, Subject } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PlayerService } from './player.service';

describe('PlayerService', () => {
    let service: PlayerService;
    let socketServiceMock: jasmine.SpyObj<SocketService>;
    let alertServiceMock: jasmine.SpyObj<AlertService>;
    let routerMock: jasmine.SpyObj<Router>;
    let httpMock: HttpTestingController;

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
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', fakeAsync(() => {
        expect(service).toBeTruthy();
        tick();
        expect(socketServiceMock.isConnected).toHaveBeenCalled();
    }));

    it('should validate room ID', fakeAsync(() => {
        const roomId = 'room1';
        service.roomId = roomId;
        service.validateRoomId().then((result) => {
            expect(result).toBe(roomId);
        });

        const req = httpMock.expectOne(`${environment.serverUrl}/game-room/validate/${roomId}`);
        expect(req.request.method).toBe('GET');
        req.flush({});
        tick();
    }));

    it('should handle error when validating room ID', fakeAsync(() => {
        const roomId = 'room1';
        const errorMessage = 'Room not found';

        service.validateRoomId(roomId).catch((error) => {
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(error.status).toBe(HttpMessage.NOT_FOUND);
            expect(alertServiceMock.alert).toHaveBeenCalledWith(errorMessage);
        });

        const req = httpMock.expectOne(`${environment.serverUrl}/game-room/validate/${roomId}`);
        expect(req.request.method).toBe('GET');
        req.flush({ message: errorMessage }, { status: HttpMessage.NOT_FOUND, statusText: 'Not Found' });
        tick();
    }));

    it('should select avatar', fakeAsync(() => {
        const roomId = 'room1';
        const player = { id: 'player1', name: 'Player 1', avatar: 'avatar1', isHost: false };
        service.roomId = roomId;
        service.player = player;

        service.selectAvatar();

        const req = httpMock.expectOne(`${environment.serverUrl}/game-room/selectAvatar`);
        expect(req.request.method).toBe('POST');
        req.flush({ player });

        tick();
        expect(service.player).toEqual(player);
        expect(routerMock.navigate).toHaveBeenCalledWith(['/loading/', roomId]);
    }));

    it('should handle error when selecting avatar', fakeAsync(() => {
        const roomId = 'room1';
        const player = { id: 'player1', name: 'Player 1', avatar: 'avatar1', isHost: false };
        const errorMessage = 'Avatar already selected';
        service.roomId = roomId;
        service.player = player;

        service.selectAvatar();

        const req = httpMock.expectOne(`${environment.serverUrl}/game-room/selectAvatar`);
        expect(req.request.method).toBe('POST');
        req.flush({ message: errorMessage }, { status: 400, statusText: 'Bad Request' });

        tick();
        expect(alertServiceMock.alert).toHaveBeenCalledWith(errorMessage);
    }));

    it('should create game', fakeAsync(() => {
        const gameId = 'game1';
        const roomId = 'room1';

        service.createGame(gameId);

        const req = httpMock.expectOne(`${environment.serverUrl}/game-room/create`);
        expect(req.request.method).toBe('POST');
        req.flush({ roomId });

        tick();
        expect(service.roomId).toBe(roomId);
        expect(routerMock.navigate).toHaveBeenCalledWith(['/stats/', roomId]);
    }));

    it('should handle error when creating game', fakeAsync(() => {
        const gameId = 'game1';
        const errorMessage = 'Game creation failed';

        service.createGame(gameId);

        const req = httpMock.expectOne(`${environment.serverUrl}/game-room/create`);
        expect(req.request.method).toBe('POST');
        req.flush({ message: errorMessage }, { status: 400, statusText: 'Bad Request' });

        tick();
        expect(alertServiceMock.alert).toHaveBeenCalledWith(errorMessage);
    }));

    it('should update room', () => {
        service.roomId = 'room1';
        service.updateRoom();
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.RoomUpdate, { roomId: 'room1' });
    });

    it('should update avatars', () => {
        service.roomId = 'room1';
        service.updateAvatars();
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.AvatarUpdate, { roomId: 'room1' });
    });

    it('should kick player', () => {
        service.roomId = 'room1';
        const player = 'player1';
        service.kickPlayer(player);
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.KickPlayer, { player, roomId: 'room1' });
    });

    it('should join game', () => {
        const roomId = 'room1';
        service.joinGame(roomId, true);
        expect(service.player.isHost).toBe(true);
        expect(service.roomId).toBe(roomId);
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.JoinGame, { roomId });
    });

    it('should start game', () => {
        service.roomId = 'room1';
        service.startGame();
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.StartGame, { roomId: 'room1' });
    });

    it('should quit game', () => {
        service.quitGame();
        expect(socketServiceMock.disconnect).toHaveBeenCalled();
    });

    it('should add virtual player', () => {
        service.roomId = 'room1';
        service.addVirtualPlayer(VirtualPlayerTypes.DEFENSIVE);
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.AddVirtualPlayer, {
            roomId: 'room1',
            type: VirtualPlayerTypes.DEFENSIVE,
        });
    });

    it('should toggle lock', () => {
        service.roomId = 'room1';
        service.toggleLock();
        expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(GameRoomEvents.ToggleLock, { roomId: 'room1' });
    });

    it('should navigate to home and alert when disconnected with roomId', fakeAsync(() => {
        service.roomId = 'room1';
        const alertMessage = 'Vous avez quitté la partie';

        socketServiceMock.isConnected.and.returnValue(of(false));
        service['setupListeners']();

        tick();
        expect(service.roomId).toBe('');
        expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
        expect(alertServiceMock.alert).toHaveBeenCalledWith(alertMessage);
    }));
    it('should set playerId if socket connects', fakeAsync(() => {
        service.roomId = 'room1';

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
});
