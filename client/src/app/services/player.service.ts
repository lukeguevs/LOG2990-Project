import { Injectable, OnDestroy } from '@angular/core';
import { SocketService } from '@app/services/socket.service';
import { AVATARS } from '@common/avatar';
import { Router } from '@angular/router';
import { Player, VirtualPlayerTypes } from '@common/interfaces';
import { GameRoomEvents } from '@common/gateway-events';
import { SocketResponse } from '@app/interfaces/socket-responses';
import { AlertService } from '@app/services/alert.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Subject, takeUntil, Observable} from 'rxjs';

interface SelectAvatarResponse {
    player: Player;
}
interface CreateGameResponse {
    message?: string;
    roomId?: string;
}
const baseUrl = `${environment.serverUrl}/game-room`;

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

    getPlayers(): Observable<Player[]> {
        return this.http.get<Player[]>(`${baseUrl}/${this.roomId}/players`);
    }
    async validateRoomId(roomId = this.roomId): Promise<string> {
        return new Promise((resolve, reject) => {
            this.http.get(`${baseUrl}/validate/${roomId}`).subscribe({
                next: () => resolve(roomId),
                error: (error: HttpErrorResponse) => {
                    this.alertService.alert(error.error.message);
                    reject(error);
                },
            });
        });
    }
    selectAvatar(): void {
        this.http.post<SelectAvatarResponse>(`${baseUrl}/selectAvatar`, { roomId: this.roomId, player: this.player }).subscribe({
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
        this.http.post<CreateGameResponse>(`${baseUrl}/create`, { gameId }).subscribe({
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
        this.socketService.sendMessage(GameRoomEvents.RoomUpdate, { roomId: this.roomId });
    }
    updateAvatars() {
        this.socketService.sendMessage(GameRoomEvents.AvatarUpdate, { roomId: this.roomId });
    }
    kickPlayer(player: string) {
        this.socketService.sendMessage(GameRoomEvents.KickPlayer, { player, roomId: this.roomId });
    }
    joinGame(roomId: string, isHost: boolean) {
        this.player.isHost = isHost;
        this.roomId = roomId;
        this.socketService.sendMessage(GameRoomEvents.JoinGame, { roomId });
    }
    startGame() {
        this.socketService.sendMessage(GameRoomEvents.StartGame, { roomId: this.roomId });
    }
    quitGame() {
        if (this.player) {
        }
        this.socketService.disconnect();
    }
    addVirtualPlayer(type: VirtualPlayerTypes) {
        this.socketService.sendMessage(GameRoomEvents.AddVirtualPlayer, { roomId: this.roomId, type });
    }
    toggleLock() {
        this.socketService.sendMessage(GameRoomEvents.ToggleLock, { roomId: this.roomId });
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
    getPlayer() {
        return this.player;
    }
}
