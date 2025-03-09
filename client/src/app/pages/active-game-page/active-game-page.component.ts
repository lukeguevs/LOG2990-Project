import { Component, OnInit } from '@angular/core';
import { ActiveGridComponent } from '@app/components/active-grid/active-grid.component';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { PlayerPanelComponent } from '@app/components/player-panel/player-panel.component';
import { TimerComponent } from '@app/components/timer/timer.component';
import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TimeService } from '@app/services/time/time.service';
import { TurnService } from '@app/services/turn/turn-service';
import { POPUP_LENGTH, TURN_TIME } from '@common/constants';
import { Grid, Player } from '@common/interfaces';

@Component({
    selector: 'app-active-game-page',
    templateUrl: './active-game-page.component.html',
    styleUrls: ['./active-game-page.component.scss'],
    imports: [ActiveGridComponent, GameChatComponent, TimerComponent, PlayerPanelComponent],
    standalone: true,
})
export class ActiveGamePageComponent implements OnInit {
    gamePagePlayer: Player | null;
    isSaving: boolean = false;
    players: Player[] | null = [];
    isTurnPopupVisible: boolean = false;
    isMyTurn: boolean = false;
    

    constructor(
        private playerMovementService: PlayerMovementService,
        private playerService: PlayerService,
        private timeService: TimeService,
        private socketService: SocketService,
        private turnService: TurnService
    ) {}

    ngOnInit() {
        this.turnService.getCurrentTurn().subscribe(() => {
            this.isMyTurn = this.turnService.isMyTurn();
            if (this.isMyTurn) {
                this.showTurnPopup();
            }
        });
        this.timeService.startTimer();
    }

    startGameTimer() {
        const roomId = this.playerService.roomId;
        if (roomId) {
            this.timeService.startTimer(TURN_TIME);
        }
    }

    showTurnPopup() {
        this.isTurnPopupVisible = true;
        setTimeout(() => {
            this.isTurnPopupVisible = false;
        }, POPUP_LENGTH);
    }

    toggleIsSaving(newValue: boolean) {
        this.isSaving = newValue;
    }

    onGridInitialized(grid: Grid) {
        this.playerMovementService.setGrid(grid);
    }

    quitGame() {
        this.socketService.disconnect();
    }

    nextTurn() {
        this.turnService.nextTurn();
    }
}
