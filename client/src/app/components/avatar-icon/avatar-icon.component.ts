import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Avatar, AVATARS } from '@common/avatar';
import { SocketService } from '@app/services/socket.service';

@Component({
    selector: 'app-avatar-icon',
    imports: [],
    standalone: true,
    templateUrl: './avatar-icon.component.html',
    styleUrl: './avatar-icon.component.scss',
})
export class AvatarIconComponent {
    @Input() avatar: Avatar = AVATARS[0];
    @Input() isAvailable: boolean = true;
    @Input() isSelected: boolean = false;

    @Output() selected = new EventEmitter<void>();

    constructor(private socketService: SocketService) {
    }

    onSelect(): void {
        this.socketService.avatar = this.avatar;
        this.selected.emit();
    }
}
