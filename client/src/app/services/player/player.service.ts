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
    RoomData,
    SelectAvatarResponse,
    SocketPayload,
    SocketResponse,
    VirtualPlayerPayload,
} from '@common/interfaces';
import { Observable, Subject, takeUntil } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class PlayerService implements OnDestroy {
    private _player: Player = {
        name: '',
        id: '',
        avatar: AVATARS[0].name,
        stats: undefined,
        isHost: false,
    };

    private _roomId: string = '';
    private destroy$ = new Subject<void>();
    private isInitialized = false;

    constructor(
        private socketService: SocketService,
        private router: Router,
        private alertService: AlertService,
        private http: HttpClient,
    ) {
        this.setupListeners();
        this.isInitialized = true;
    }
    get player() {
        return this._player;
    }
    get roomId() {
        return this._roomId;
    }
    set player(player: Player) {
        this._player = player;
    }
    set roomId(roomId: string) {
        this._roomId = roomId;
    }

    getPlayers(): Observable<Player[]> {
        if (this.roomId) {
            return this.http.get<Player[]>(`${GAME_ROOM_URL}/${this.roomId}/players`);
        } else {
            return new Observable<Player[]>((observer) => {
                observer.next([]);
                observer.complete();
            });
        }
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
        this.socketService.off(GameRoomEvents.KickUpdate);
        this.socketService.off(GameRoomEvents.RoomUpdate);
    }
    async validateRoomId(roomId = this.roomId): Promise<string> {
        if (!this.isInitialized) {
            this.isInitialized = !this.isInitialized;
            this.setupListeners();
        }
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
        this.http.post<SelectAvatarResponse>(`${GAME_ROOM_URL}/selectAvatar`, { roomId: this._roomId, player: this._player }).subscribe({
            next: (response) => {
                this._player = response.player;
                this.updateAvatars();
                this.router.navigate(['/loading/', this.roomId]).then();
            },
            error: (error: HttpErrorResponse) => {
                this.alertService.alert(error.error?.message);
            },
        });
    }
    createGame(gameId: string): void {
        if (!this.isInitialized) {
            this.isInitialized = !this.isInitialized;
            this.setupListeners();
        }
        this.http.post<CreateGameResponse>(`${GAME_ROOM_URL}/create`, { gameId }).subscribe({
            next: (response) => {
                if (response.roomId) {
                    this._roomId = response.roomId;
                    this.joinGame(this.roomId, true);
                    this.router.navigate(['/stats']).then();
                }
            },
            error: (error: HttpErrorResponse) => {
                this.alertService.alert(error.error?.message);
            },
        });
    }
    updateRoom() {
        this.socketService.sendMessage<SocketPayload>(GameRoomEvents.RoomUpdate, { roomId: this._roomId });
    }
    updateAvatars() {
        this.socketService.sendMessage<SocketPayload>(GameRoomEvents.AvatarUpdate, { roomId: this._roomId });
    }
    getAvatarImagePath(avatarName: string): string {
        const playerAvatar = AVATARS.find((avatar) => avatar.name === avatarName);
        return playerAvatar ? playerAvatar.image : 'assets/avatar_png/yang.png';
    }
    kickPlayer(player: string) {
        this.socketService.sendMessage<KickPayload>(GameRoomEvents.KickPlayer, { player, roomId: this._roomId });
    }
    joinGame(roomId: string, isHost: boolean) {
        this._player.isHost = isHost;
        this._roomId = roomId;
        this.socketService.sendMessage<SocketPayload>(GameRoomEvents.JoinGame, { roomId });
    }
    startGame() {
        this.socketService.sendMessage<SocketPayload>(GameRoomEvents.StartGame, { roomId: this._roomId });
    }
    quitGame() {
        this.socketService.disconnect();
    }
    addVirtualPlayer(type: VirtualPlayerTypes) {
        this.socketService.sendMessage<VirtualPlayerPayload>(GameRoomEvents.AddVirtualPlayer, { roomId: this._roomId, type });
    }
    toggleLock() {
        this.socketService.sendMessage<SocketPayload>(GameRoomEvents.ToggleLock, { roomId: this._roomId });
    }
    private setupListeners() {
        this.socketService
            .isConnected()
            .pipe(takeUntil(this.destroy$))
            .subscribe((isConnected) => {
                if (!isConnected) {
                    if (this._roomId) {
                        this.reset();
                        this.router.navigate(['/home']).then(() => {
                            this.alertService.alert('Vous avez quitté la partie');
                        });
                    }
                } else {
                    this._player.id = this.socketService.getSocketId();
                }
            });
        this.socketService.on<SocketResponse>(GameRoomEvents.KickUpdate, (data) => {
            this.reset();
            if (data.message) this.router.navigate(['/home']).then(() => this.alertService.alert(data.message as string));
        });
        this.socketService.on<RoomData>(GameRoomEvents.RoomUpdate, (room) => {
            if (room.players) {
                for (const player of room.players) {
                    if (!this._player.avatar && this._player.id === player.id) {
                        this._player = player;
                    }
                }
            }
        });
    }
    private reset() {
        this._roomId = '';
        this._player = {
            name: '',
            id: '',
            isHost: false,
            avatar: AVATARS[0].name,
            stats: undefined,
        };
        this.ngOnDestroy();
        this.isInitialized = false;
    }
}
