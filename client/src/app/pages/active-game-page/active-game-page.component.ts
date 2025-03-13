import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActiveGridComponent } from '@app/components/active-grid/active-grid.component';
import { DebugComponent } from '@app/components/debug/debug.component';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { PlayerListComponent } from '@app/components/player-list/player-list.component';
import { PlayerPanelComponent } from '@app/components/player-panel/player-panel.component';
import { TimerComponent } from '@app/components/timer/timer.component';
import { VsPopUpComponent } from '@app/components/vs-pop-up/vs-pop-up.component';
import { CombatService } from '@app/services/combat/combat.service';
import { GameOverService } from '@app/services/game-over/game-over-service';
import { SocketService } from '@app/services/socket/socket.service';
import { PlayerMovementService } from '@app/services/turn/player-mouvement/player-movement.service';
import { TurnService } from '@app/services/turn/turn-service';
import { POPUP_LENGTH } from '@common/constants';
import { Actions } from '@common/enums';
import { Grid, Player } from '@common/interfaces';
import { combineLatest, Subscription } from 'rxjs';
@Component({
    selector: 'app-active-game-page',
    templateUrl: './active-game-page.component.html',
    styleUrls: ['./active-game-page.component.scss'],
    imports: [ActiveGridComponent, GameChatComponent, TimerComponent, PlayerPanelComponent, DebugComponent, PlayerListComponent, VsPopUpComponent],
    standalone: true,
})
export class ActiveGamePageComponent implements OnInit, OnDestroy {
    players: Player[] | undefined = [];
    isTurnPopupVisible: boolean = false;
    isMyTurn: boolean = false;
    isGameOver: boolean = false;
    private currentActivePlayer: Player | undefined;


    private turnSubscription: Subscription;
    private gameOverSubscription: Subscription;

    constructor(
        private playerMovementService: PlayerMovementService,
        private socketService: SocketService,
        private combatService: CombatService,
        private turnService: TurnService,
        private gameOverService: GameOverService,
    ) {}

    getAdjacentPlayer() {
        return this.combatService.getAdjacentPlayer();
    }
    getCurrentPlayer() {
        return this.currentActivePlayer;
    }
    getIsCombat() {
        return this.combatService.isCombat;
    }
    ngOnInit() {
        this.turnSubscription = combineLatest([this.turnService.getCurrentTurn(), this.turnService.blockPlaying]).subscribe(
            ([currentPlayer, blockPlaying]) => {
                this.currentActivePlayer = currentPlayer;
                this.isMyTurn = this.turnService.isMyTurn();
                if (this.isMyTurn && !blockPlaying) {
                    this.showTurnPopup();
                }
            },
        );
        this.gameOverSubscription = combineLatest([this.gameOverService.getGameOverStatus(), this.gameOverService.getWinner()]).subscribe(
            ([isGameOver, winner]) => {
                this.gameOverService.handleGameOver(isGameOver, winner, this.turnService.getPlayer());
            },
        );

        this.combatService.startTrackingGrid();
    }

    ngOnDestroy() {
        if (this.turnSubscription) {
            this.turnSubscription.unsubscribe();
        }
        if (this.gameOverSubscription) {
            this.gameOverSubscription.unsubscribe();
        }
        this.combatService.stopTrackingGrid();
    }

    startCombat() {
        this.combatService.sendCombatInit(this.currentActivePlayer as Player, Actions.START_COMBAT);
    }

    showTurnPopup() {
        this.isTurnPopupVisible = true;
        setTimeout(() => {
            this.isTurnPopupVisible = false;
        }, POPUP_LENGTH);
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
