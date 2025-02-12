import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-join-page',
    templateUrl: './join-page.component.html',
    styleUrls: ['./join-page.component.scss'],
    standalone: true,
    imports: [FormsModule],
})
export class JoinPageComponent {
    roomCode: string = '';
    roomCodeInvalid: boolean = false;

    isValidCode(): boolean {
        return /^\d{4}$/.test(this.roomCode);
    }

    onSubmit() {
        if (this.isValidCode()) {
            alert(1);
            this.roomCodeInvalid = false;
        } else {
            this.roomCodeInvalid = true;
        }
    }
}
