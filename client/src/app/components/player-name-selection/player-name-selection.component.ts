import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PlayerService } from '@app/services/player.service';

@Component({
    selector: 'app-player-name-selection',
    imports: [FormsModule],
    standalone: true,
    templateUrl: './player-name-selection.component.html',
    styleUrl: './player-name-selection.component.scss',
})
export class PlayerNameSelectionComponent {
    @Input() isVisible: boolean = true;
    @Output() isVisibleChange = new EventEmitter<boolean>();
    backGround: string = 'assets/creation_cards_back_ground.png';
    username: string = '';

    constructor(
        private playerService: PlayerService,
        private router: Router,
    ) {}

    validateUsername(): boolean {
        if (this.username.trim()) {
            return true;
        }
        return false;
    }

    xButtonClick() {
        this.isVisible = false;
        this.isVisibleChange.emit(this.isVisible);
    }
    async validateButtonClick() {
        this.isVisible = false;
        this.isVisibleChange.emit(this.isVisible);
        this.playerService.player.name = this.username;
        this.playerService.validateRoomId().then((response) => {
            if (response) {
                this.playerService.selectAvatar();
                this.router.navigate(['/stats/', response]).then();
            }
        });
    }
}
