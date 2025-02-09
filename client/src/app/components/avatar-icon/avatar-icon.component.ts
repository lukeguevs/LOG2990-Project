import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Avatar, avatars } from '@common/avatar';

@Component({
    selector: 'app-avatar-icon',
    imports: [],
    standalone: true,
    templateUrl: './avatar-icon.component.html',
    styleUrl: './avatar-icon.component.scss',
})
export class AvatarIconComponent {
    @Input() avatar: Avatar = avatars[0];
    @Input() isAvailable: boolean = true;
    @Input() isSelected: boolean = false;

    @Output() selected = new EventEmitter<void>();

    onSelect(): void {
        this.selected.emit();
    }
}
