import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { SocketService } from '@app/services/socket.service';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-join-page',
    templateUrl: './join-page.component.html',
    styleUrls: ['./join-page.component.scss'],
    standalone: true,
    imports: [
        FormsModule,
    ],
})
export class JoinPageComponent implements OnInit, OnDestroy {
    roomCode: string = '';
    errorMessage: string = '';
    private connectionSubscription: Subscription;

    constructor(
        private router: Router,
        private socketService: SocketService,
    ) {}

    ngOnInit() {
        this.connectionSubscription = this.socketService.isConnected().subscribe(
            (connected) => {
                if (connected) {
                    this.setupSocketListeners();
                }
            }
        );
    }

    ngOnDestroy() {
        if (this.connectionSubscription) {
            this.connectionSubscription.unsubscribe();
        }
        this.socketService.off('codeValidation');
    }

    private setupSocketListeners() {
        this.socketService.on('codeValidation', this.handleCodeValidation);
    }

    private handleCodeValidation = (response: { success: boolean, message?: string }) => {
        if (response.success) {
            this.router.navigate([`/stats/${this.roomCode}`]);
        } else {
            this.errorMessage = response.message || 'Invalid room code';
        }
    }

    isValidCode(): boolean {
        return /^\d{4}$/.test(this.roomCode);
    }

    onSubmit() {
        this.errorMessage = '';
        if (this.isValidCode()) {
            this.socketService.sendMessage('joinGame', { code: this.roomCode })
                .catch(error => {
                    console.error('Failed to send joinGame message:', error);
                    this.errorMessage = 'Failed to join game. Please try again.';
                });
        } else {
            this.errorMessage = 'Please enter a valid 4-digit code';
        }
    }
}
