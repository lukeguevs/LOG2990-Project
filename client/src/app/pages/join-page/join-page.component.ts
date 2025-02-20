import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlayerService } from '@app/services/player.service';

@Component({
    selector: 'app-join-page',
    templateUrl: './join-page.component.html',
    styleUrls: ['./join-page.component.scss'],
    standalone: true,
    imports: [FormsModule],
})
export class JoinPageComponent {
    roomCode: string = '';

    constructor(private playerService: PlayerService) {}
    isValidCode(): boolean {
        return /^\d{4}$/.test(this.roomCode);
    }

    onSubmit() {
        if (this.isValidCode()) {
            this.playerService.validateRoomId(0, this.roomCode);
        }
    }
}
