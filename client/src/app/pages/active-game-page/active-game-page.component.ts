import { Component } from '@angular/core';
import { ActiveGridComponent } from '@app/components/active-grid/active-grid.component';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { AlertService } from '@app/services/alert.service';
import { GridService } from '@app/services/grid-service.service';
import { PlayerMovementService } from '@app/services/player-movement.service';
import { PlayerService } from '@app/services/player.service';
import { Grid } from '@common/interfaces';

@Component({
    selector: 'app-active-game-page',
    templateUrl: './active-game-page.component.html',
    styleUrls: ['./active-game-page.component.scss'],
    imports: [ActiveGridComponent, GameChatComponent],
    standalone: true,
})
export class ActiveGamePageComponent {
    isSaving: boolean = false;

    constructor(
        private gridService: GridService,
        private playerMovementService: PlayerMovementService,
        private playerService: PlayerService,
        private alertService: AlertService,
    ) {}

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

    onGridInitialized(grid: Grid) {
        this.playerMovementService.setGrid(grid);
    }

    tileClick(event: { x: number; y: number }) {
        const { x, y } = event;
        // console.log('Clic sur la tuile:', x, y); // Optionnel: pour tester dans la console

        this.playerMovementService
            .movePlayer({ x, y })
            .then(() => {
                this.alertService.alert('Le joueur a été déplacé');
            })
            .catch((error) => {
                this.alertService.alert(error);
            });
    }

    quitGame() {
        this.playerService.quitGame();
    }
}
