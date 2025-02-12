import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SocketService } from '@app/services/socket.service';
import { FormsModule } from '@angular/forms';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-join-page',
    templateUrl: './join-page.component.html',
    styleUrls: ['./join-page.component.scss'],
    standalone: true,
    imports: [
        FormsModule,
    ],
})
export class JoinPageComponent {
    roomCode: string = '';
    roomCodeInvalid: boolean = false;

    constructor(
        private router: Router,
        private socketService: SocketService,
    ) {
        this.socketService.connect(environment.serverUrl + 'game-room');
    }

    isValidCode(): boolean {
        console.log(environment.serverUrl.replace('/api', '') + '/game-room');
        return /^\d{4}$/.test(this.roomCode);
    }

    onSubmit() {
        if (this.isValidCode()) {
            this.socketService.sendMessage({ action: 'joinGame', code: this.roomCode });

            this.socketService.onMessage().subscribe((data) => {
                if (typeof data === 'string') {
                    const response = JSON.parse(data);
                    if (response.success) {
                        this.router.navigate(['/stats']);
                    } else {
                        this.roomCodeInvalid = true;
                    }
                }
            });
        } else {
            this.roomCodeInvalid = true;
        }
    }
}
