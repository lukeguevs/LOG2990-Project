import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-game-card',
    templateUrl: './game-card.component.html',
    styleUrls: ['./game-card.component.scss'],
    standalone: true,
    imports: [RouterLink, MatTooltip, MatTooltipModule],
})
export class GameCardComponent {
    @Input() imagePayload: string;
    @Input() name: string;
    @Input() gridSize: string;
    @Input() gameModemode: string;
    @Input() lastModified: string;
    @Input() isHidden: boolean = false;
    @Input() description: string;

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
