import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from '@app/services/alert/alert.service';
import { SocketService } from '@app/services/socket/socket.service';
import { AVATARS } from '@common/avatar';
import { GAME_ROOM_URL } from '@common/constants';
import { VirtualPlayerTypes } from '@common/enums';
import { GameRoomEvents } from '@common/gateway-events';
import {
    CreateGameResponse,
    KickPayload,
    Player,
    SelectAvatarResponse,
    SocketPayload,
    SocketResponse,
    VirtualPlayerPayload,
} from '@common/interfaces';
import { Subject, takeUntil } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class PlayerService implements OnDestroy {
    player: Player = {
        name: '',
        id: '',
        avatar: AVATARS[0].name,
        stats: undefined,
        isHost: false,
    };
    roomId: string = '';
    selectedAvatars: string[] = [];
    private destroy$ = new Subject<void>();

    constructor(
        private socketService: SocketService,
        private router: Router,
        private alertService: AlertService,
        private http: HttpClient,
    ) {
        this.setupListeners();
    }
    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
        this.socketService.off(GameRoomEvents.KickUpdate);
    }
    async validateRoomId(roomId = this.roomId): Promise<string> {
        return new Promise((resolve, reject) => {
            this.http.get(`${GAME_ROOM_URL}/validate/${roomId}`).subscribe({
                next: () => resolve(roomId),
                error: (error: HttpErrorResponse) => {
                    this.alertService.alert(error.error.message);
                    reject(error);
                },
            });
        });
    }
    selectAvatar(): void {
        this.http.post<SelectAvatarResponse>(`${GAME_ROOM_URL}/selectAvatar`, { roomId: this.roomId, player: this.player }).subscribe({
            next: (response) => {
                this.player = response.player;
                this.updateAvatars();
                this.router.navigate(['/loading/', this.roomId]).then();
            },
            error: (error: HttpErrorResponse) => {
                this.alertService.alert(error.error?.message);
            },
        });
    }
    createGame(gameId: string): void {
        this.http.post<CreateGameResponse>(`${GAME_ROOM_URL}/create`, { gameId }).subscribe({
            next: (response) => {
                if (response.roomId) {
                    this.roomId = response.roomId;
                    this.joinGame(this.roomId, true);
                    this.router.navigate(['/stats/', this.roomId]).then();
                }
            },
            error: (error: HttpErrorResponse) => {
                this.alertService.alert(error.error?.message);
            },
        });
    }
    updateRoom() {
        this.socketService.sendMessage<SocketPayload>(GameRoomEvents.RoomUpdate, { roomId: this.roomId });
    }
    updateAvatars() {
        this.socketService.sendMessage<SocketPayload>(GameRoomEvents.AvatarUpdate, { roomId: this.roomId });
    }
    kickPlayer(player: string) {
        this.socketService.sendMessage<KickPayload>(GameRoomEvents.KickPlayer, { player, roomId: this.roomId });
    }
    joinGame(roomId: string, isHost: boolean) {
        this.player.isHost = isHost;
        this.roomId = roomId;
        this.socketService.sendMessage<SocketPayload>(GameRoomEvents.JoinGame, { roomId });
    }
    startGame() {
        this.socketService.sendMessage<SocketPayload>(GameRoomEvents.StartGame, { roomId: this.roomId });
    }
    quitGame() {
        this.socketService.disconnect();
    }
    addVirtualPlayer(type: VirtualPlayerTypes) {
        this.socketService.sendMessage<VirtualPlayerPayload>(GameRoomEvents.AddVirtualPlayer, { roomId: this.roomId, type });
    }
    toggleLock() {
        this.socketService.sendMessage<SocketPayload>(GameRoomEvents.ToggleLock, { roomId: this.roomId });
    }
    private setupListeners() {
        this.socketService
            .isConnected()
            .pipe(takeUntil(this.destroy$))
            .subscribe((isConnected) => {
                if (!isConnected) {
                    if (this.roomId) {
                        this.reset();
                        this.router.navigate(['/home']).then(() => {
                            this.alertService.alert('Vous avez quitté la partie');
                        });
                    }
                } else {
                    this.player.id = this.socketService.getSocketId();
                }
            });
        this.socketService.on<SocketResponse>(GameRoomEvents.KickUpdate, (data) => {
            this.reset();
            if (data.message) this.router.navigate(['/home']).then(() => this.alertService.alert(data.message as string));
        });
    }
    private reset() {
        this.roomId = '';
        this.player = {
            name: '',
            id: '',
            isHost: false,
            avatar: AVATARS[0].name,
            stats: undefined,
        };
    }
}
