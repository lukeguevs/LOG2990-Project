import { Component, OnInit } from '@angular/core';
import { ActiveGridComponent } from '@app/components/active-grid/active-grid.component';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { PlayerPanelComponent } from '@app/components/player-panel/player-panel.component';
import { TimerComponent } from '@app/components/timer/timer.component';
import { PlayerMovementService } from '@app/services/player-movement.service';
import { PlayerService } from '@app/services/player.service';
import { SocketService } from '@app/services/socket.service';
import { TimeService } from '@app/services/time.service';
import { TurnService } from '@app/services/turn-service';
import { TURN_TIME } from '@common/constants';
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
    currentActivePlayer: Player | null = null;
    players: Player[] | null = [];

    constructor(
        private playerMovementService: PlayerMovementService,
        private playerService: PlayerService,
        private timeService: TimeService,
        private turnService: TurnService,
        private socketService: SocketService,
    ) {}

    ngOnInit() {
        this.gamePagePlayer = this.playerService.getPlayer();
        this.turnService.initializeOrder();
        this.turnService.currentTurn$.subscribe((player) => {
            this.currentActivePlayer = player;
        });
        this.turnService.players$.subscribe((players) => {
            this.players = players;
        });
        this.startGameTimer();
    }

    startGameTimer() {
        const roomId = this.playerService.roomId;
        if (roomId) {
            this.timeService.startTimer(TURN_TIME);
        }
    }

    toggleIsSaving(newValue: boolean) {
        this.isSaving = newValue;
    }

    onGridInitialized(grid: Grid) {
        this.playerMovementService.setGrid(grid);
    }

    quitGame() {
        if (this.gamePagePlayer) {
            this.turnService.playerQuit(this.gamePagePlayer.id);
        }
        this.socketService.disconnect();
    }

    nextTurn() {
        this.turnService.nextTurn();
    }

    isMyTurn() {
        return this.currentActivePlayer?.id === this.gamePagePlayer?.id;
    }
}
