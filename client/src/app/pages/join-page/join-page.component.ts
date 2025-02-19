import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { SocketService } from '@app/services/socket.service';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { PlayerService } from '@app/services/player.service';
import { SocketResponse } from '@app/interfaces/socket-responses';
import { GameRoomEvents } from '@common/gateway-events';
import { AlertService } from '@app/services/alert.service';

@Component({
    selector: 'app-join-page',
    templateUrl: './join-page.component.html',
    styleUrls: ['./join-page.component.scss'],
    standalone: true,
    imports: [FormsModule],
})
export class JoinPageComponent implements OnInit, OnDestroy {
    roomCode: string = '';
    private connectionSubscription: Subscription;

    constructor(
        private router: Router,
        private socketService: SocketService,
        private playerService: PlayerService,
        private alertService: AlertService,
    ) {}

    ngOnInit() {
        this.connectionSubscription = this.socketService.isConnected().subscribe((connected) => {
            if (connected) {
                this.setupSocketListeners();
            }
        });
    }

    ngOnDestroy() {
        if (this.connectionSubscription) {
            this.connectionSubscription.unsubscribe();
        }
        this.socketService.off(GameRoomEvents.CodeValidation);
    }

    isValidCode(): boolean {
        return /^\d{4}$/.test(this.roomCode);
    }

    onSubmit() {
        if (this.isValidCode()) {
            this.playerService.joinGame(this.roomCode);
        }
    }
    private setupSocketListeners() {
        this.socketService.on<SocketResponse>(GameRoomEvents.CodeValidation, (response) => {
            if (response.success) {
                this.playerService.roomId = this.roomCode;
                this.router.navigate([`/stats/${this.roomCode}`]).then();
            } else {
                this.alertService.alert(response.message as string);
            }
        });
    }
}
