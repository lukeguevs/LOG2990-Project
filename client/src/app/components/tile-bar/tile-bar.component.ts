import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PopupComponent } from '../description-popup/popup.component';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
    imports: [CommonModule, PopupComponent],
})
export class TileBarComponent {
    @Output() clicked = new EventEmitter<string>();
    tiles = ['Ice', 'Water', 'Door'];

    currentTileDescription = '';
    currentTilePosition = { top: 0, left: 0 };
    isTooltipVisible = false;

    tileDescriptions = new Map<string, string>([
        ['Water', 'Water tile, useful for creating rivers.'],
        ['Ice', 'Slippery ice tile, hard to walk on.'],
        ['Door', 'A door tile, allows entry and exit.'],
    ]);

    tooltipDescription = '';
    tooltipPosition = { top: 0, left: 0 };
    popupComponent!: PopupComponent;

    onClick(event: MouseEvent, item: string) {
        this.clicked.emit(item);
    }

    onMouseOver(tile: string, tileElement: EventTarget | null) {
        if (!tileElement) return;
        const rect = (tileElement as HTMLElement).getBoundingClientRect();

        this.tooltipDescription = this.tileDescriptions.get(tile) || '';
        this.popupComponent.show(rect.top, rect.left);
    }

    onMouseOut() {
        this.popupComponent.hide();
    }
}