import { Injectable } from '@angular/core';
import { SocketService } from '@app/services/socket.service';
import { AVATARS } from '@common/avatar';
import { Router } from '@angular/router';
import { Player, VirtualPlayerTypes } from '@common/interfaces';
import { GameRoomEvents } from '@common/gateway-events';
import { SocketResponse } from '@app/interfaces/socket-responses';
import { AlertService } from '@app/services/alert.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from 'src/environments/environment';

interface SelectAvatarResponse {
    player: Player;
}
interface CreateGameResponse {
    message?: string;
    roomId?: string;
}

@Injectable({
    providedIn: 'root',
})
export class PlayerService {
    player: Player = {
        name: '',
        id: '',
        avatar: AVATARS[0].name,
        stats: undefined,
        isHost: false,
    };
    roomId: string;
    selectedAvatars: string[] = [];

    constructor(
        private socketService: SocketService,
        private router: Router,
        private alertService: AlertService,
        private http: HttpClient,
    ) {
        this.setupListeners();
    }
    validateRoomId(nextPage: number, roomId = this.roomId): void {
        this.http.get(`${environment.serverUrl}/game-room/validate/${roomId}`).subscribe({
            next: () => {
                if (nextPage === 0) {
                    this.roomId = roomId;
                    this.joinGame(roomId);
                    this.router.navigate(['/stats/', roomId]).then();
                } else {
                    this.selectAvatar();
                }
            },
            error: (error: HttpErrorResponse) => {
                this.alertService.alert(error.error?.message);
            },
        });
    }
    selectAvatar(): void {
        this.http
            .post<SelectAvatarResponse>(`${environment.serverUrl}/game-room/selectAvatar`, { roomId: this.roomId, player: this.player })
            .subscribe({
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
        this.http.post<CreateGameResponse>(`${environment.serverUrl}/game-room/create`, { gameId }).subscribe({
            next: (response) => {
                if (response.roomId) {
                    this.roomId = response.roomId;
                    this.player.isHost = true;
                    this.joinGame(this.roomId);
                    this.router.navigate(['/stats/', this.roomId]).then();
                }
            },
            error: (error: HttpErrorResponse) => {
                this.alertService.alert(error.error?.message);
            },
        });
    }
    updateRoom() {
        this.socketService.sendMessage(GameRoomEvents.RoomUpdate, { roomId: this.roomId });
    }
    updateAvatars() {
        this.socketService.sendMessage(GameRoomEvents.AvatarUpdate, { roomId: this.roomId });
    }
    kickPlayer(player: string) {
        this.socketService.sendMessage(GameRoomEvents.KickPlayer, { player, roomId: this.roomId });
    }
    joinGame(roomId: string) {
        this.socketService.sendMessage(GameRoomEvents.JoinGame, { roomId });
    }
    quitGame() {
        this.socketService.disconnect();
    }
    addVirtualPlayer(type: VirtualPlayerTypes) {
        this.socketService.sendMessage(GameRoomEvents.AddVirtualPlayer, { roomId: this.roomId, type });
    }
    toggleLock() {
        this.socketService.sendMessage(GameRoomEvents.ToggleLock, { roomId: this.roomId });
    }
    private setupListeners() {
        this.socketService.isConnected().subscribe((isConnected) => {
            if (!isConnected) {
                if (this.roomId !== '') {
                    this.reset();
                    this.router.navigate(['/home']).then(() => this.alertService.alert('Vous avez quitté la partie'));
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
