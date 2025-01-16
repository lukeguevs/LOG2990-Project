import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';

import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-tile-bar',
    standalone: true,
    templateUrl: './tile-bar.component.html',
    styleUrls: ['./tile-bar.component.scss'],
    imports: [CommonModule, MatTooltipModule],
})
export class TileBarComponent {
    @Output() clicked = new EventEmitter<string>();
    tiles = ['Ice', 'Water', 'Door'];

    currentTileDescription = '';
    currentTilePosition = { top: 0, left: 0 };

    private mouseOverSubject = new Subject<{ tile: string; tileElement: HTMLElement }>();

    // eslint-disable-next-line @typescript-eslint/member-ordering
    tileDescriptions = new Map<string, string>([
        ['Water', 'Water tile, useful for creating rivers.'],
        ['Ice', 'Slippery ice tile, hard to walk on.'],
        ['Door', 'A door tile, allows entry and exit.'],
    ]);

    onClick(tile: string) {
        if (this.currentTileDescription !== tile) {
            this.currentTileDescription = tile;
            this.clicked.emit(tile);
        } else {
            this.currentTileDescription = '';
            this.clicked.emit('');
        }
    }

    onMouseOver(tile: string, tileElement: EventTarget | null) {
        if (!tileElement) return;
        this.mouseOverSubject.next({ tile, tileElement: tileElement as HTMLElement });
    }

    onMouseOut() {
        this.currentTilePosition = { top: 0, left: 0 };
    }
}
