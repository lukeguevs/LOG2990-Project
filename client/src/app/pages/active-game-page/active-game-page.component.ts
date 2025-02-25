import { Component } from '@angular/core';
import { ActiveGridComponent } from '@app/components/active-grid/active-grid.component';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { GameInfoComponent } from '@app/components/game-info/game-info.component';
import { PlayerInfoComponent } from '@app/components/player-info/player-info.component';
import { GridService } from '@app/services/grid-service.service';
import { PlayerMovementService } from '@app/services/player-movement.service';
import { Grid } from '@common/interfaces';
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

    constructor(private gridService: GridService, private playerMovementService: PlayerMovementService) {}
    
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

    onTileClick(event: { x: number, y: number }) {
        const { x, y } = event;
        console.log('Clic sur la tuile:', x, y);  // Optionnel: pour tester dans la console
        
        this.playerMovementService.movePlayer({ x, y })
            .then(() => {
                console.log('Le joueur a été déplacé');
            })
            .catch((error) => {
                console.error('Erreur lors du déplacement :', error);
            });
    }
}
