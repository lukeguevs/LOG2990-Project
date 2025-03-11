import { Component, OnInit } from '@angular/core';
import { ActiveGridComponent } from '@app/components/active-grid/active-grid.component';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { PlayerPanelComponent } from '@app/components/player-panel/player-panel.component';
import { TimerComponent } from '@app/components/timer/timer.component';
import { CombatService } from '@app/services/combat/combat.service';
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
    private currentActivePlayer: Player | null = null;
    
    constructor(
        private playerMovementService: PlayerMovementService,
        private playerService: PlayerService,
        private timeService: TimeService,
        private turnService: TurnService,
        private socketService: SocketService,
        private combatService: CombatService,
    ) {}

    getAdjacentPlayer(){
        return this.combatService.getAdjacentPlayer();
    }
    getCurrentPlayer(){
        return this.currentActivePlayer;
    }
    ngOnInit() {
        this.gamePagePlayer = this.playerService.player;
        this.turnService.initializeOrder();
        this.turnService.currentTurn$.subscribe((player) => {
            this.currentActivePlayer = player;
        });
        this.turnService.players$.subscribe((players) => {
            this.players = players;
        });
        this.turnService.currentTurn$.subscribe(() => {
            if (this.isMyTurn()) {
                this.showTurnPopup();
            }
        });
        this.startGameTimer();
        this.combatService.startTrackingGrid();
    }

    ngOnDestroy() {
        this.combatService.stopTrackingGrid();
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
