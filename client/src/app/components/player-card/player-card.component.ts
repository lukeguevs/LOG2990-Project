import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-player-card',
    templateUrl: './player-card.component.html',
    styleUrls: ['./player-card.component.scss'],
    standalone: true,
})
export class PlayerCardComponent {
    @Input() imageAvatar: string;
    @Input() name: string;

    @Output() kick = new EventEmitter<void>();

    onKick() {
        this.kick.emit();
    }
}
