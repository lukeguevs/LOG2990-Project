import { Component } from '@angular/core';
import { GridService } from '@app/services/grid-service.service';
import { ActiveGridComponent } from '@app/components/active-grid/active-grid.component';
import { GameInfoComponent } from '@app/components/game-info/game-info.component';
import { PlayerInfoComponent } from '@app/components/player-info/player-info.component';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { InitGameComponent } from "../../components/init-game/init-game.component";
@Component({
    selector: 'app-active-game-page',
    templateUrl: './active-game-page.component.html',
    styleUrls: ['./active-game-page.component.scss'],
    imports: [ActiveGridComponent, GameInfoComponent, PlayerInfoComponent, GameChatComponent, InitGameComponent],
    standalone: true,
})
export class ActiveGamePageComponent {
    isSaving: boolean = false;

    constructor(private gridService: GridService) {}

    onMouseMove(event: MouseEvent) {
        this.gridService.onMouseMove(event);
    }

    onDragEnd(event: DragEvent) {
        this.gridService.onDragEnd(event);
    }

    onContextMenu(event: MouseEvent) {
        this.gridService.onContextMenu(event);
    }

    onMouseUp(event: MouseEvent) {
        this.gridService.onMouseUp(event);
    }

    onMouseDown(event: MouseEvent) {
        this.gridService.onMouseDown(event);
    }

    toggleIsSaving(newValue: boolean) {
        this.isSaving = newValue;
    }
}
