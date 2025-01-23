import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-game-card',
    templateUrl: './game-card.component.html',
    styleUrls: ['./game-card.component.scss'],
    standalone: true,
    imports: [RouterLink, MatTooltip, MatTooltipModule],
    standalone: true,
})
export class GameCardComponent {
    @Input() imageUrl: string;
    @Input() name: string;
    @Input() size: string;
    @Input() mode: string;
    @Input() lastModified: string;
    @Input() isHidden: boolean = false;
    @Input() gameDescription: string;

    @Output() edit = new EventEmitter<void>();
    @Output() hide = new EventEmitter<void>();
    @Output() delete = new EventEmitter<void>();

    onEdit() {
        this.edit.emit();
    }

    onHide() {
        this.isHidden = !this.isHidden;
        this.hide.emit();
    }

    onDelete() {
        this.delete.emit();
    }
}
