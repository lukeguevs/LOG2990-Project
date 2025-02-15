import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { SocketService } from '@app/services/socket.service';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { PlayerService } from '@app/services/player.service';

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
        this.socketService.off('codeValidation');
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
        // @ts-ignore
        this.socketService.on('codeValidation', this.handleCodeValidation);
    }

    private handleCodeValidation = (response: { success: boolean; message?: string }) => {
        if (response.success) {
            this.playerService.roomId = this.roomCode;
            this.router.navigate([`/stats/${this.roomCode}`]).then();
        } else {
            alert(response.message);
        }
    };
}
