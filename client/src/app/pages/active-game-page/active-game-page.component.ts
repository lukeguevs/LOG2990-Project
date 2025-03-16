import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActiveGridComponent } from '@app/components/active-grid/active-grid.component';
import { DebugComponent } from '@app/components/debug/debug.component';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { PlayerListComponent } from '@app/components/player-list/player-list.component';
import { PlayerPanelComponent } from '@app/components/player-panel/player-panel.component';
import { TimerComponent } from '@app/components/timer/timer.component';
import { VsPopUpComponent } from '@app/components/vs-pop-up/vs-pop-up.component';
import { CombatService } from '@app/services/combat/combat.service';
import { GameOverService } from '@app/services/game-over/game-over-service';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { POPUP_LENGTH } from '@common/constants';
import { Actions } from '@common/enums';
import { Player } from '@common/interfaces';
import { combineLatest, Subscription } from 'rxjs';
import { GameInfoComponent } from '@app/components/game-info/game-info.component';
@Component({
    selector: 'app-active-game-page',
    templateUrl: './active-game-page.component.html',
    styleUrls: ['./active-game-page.component.scss'],
    imports: [  ActiveGridComponent, 
                GameChatComponent, 
                TimerComponent, 
                PlayerPanelComponent, 
                DebugComponent, 
                PlayerListComponent, 
                VsPopUpComponent, 
                GameInfoComponent],
    standalone: true,
})
export class ActiveGamePageComponent implements OnInit, OnDestroy {
    @ViewChild('vsPopup') vsPopUpComponent!: VsPopUpComponent;
    private _isMyTurn: boolean = false;
    private _isTurnPopupVisible: boolean = false;
    private currentActivePlayer: Player | undefined;

    private turnSubscription: Subscription;
    private gameOverSubscription: Subscription;

    constructor(
        private combatService: CombatService,
        private turnService: TurnService,
        private gameOverService: GameOverService,
        private playerService: PlayerService,
    ) {}

    get isTurnPopupVisible() {
        return this._isTurnPopupVisible;
    }

    get isMyTurn() {
        return this._isMyTurn;
    }

    onContextMenu(event: MouseEvent) {
        event.preventDefault();
    }

    getAdjacentPlayer() {
        return this.combatService.getAdjacentPlayer();
    }
    getIsCombat() {
        return this.combatService.isCombat;
    }
    ngOnInit() {
        this.turnSubscription = combineLatest([this.turnService.getCurrentTurn(), this.turnService.blockPlaying]).subscribe(
            ([currentPlayer, blockPlaying]) => {
                this.currentActivePlayer = currentPlayer;
                this._isMyTurn = this.turnService.isMyTurn();
                if (this._isMyTurn && !blockPlaying) {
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
        // this.turnService.freezeTurn();
        this.combatService.sendCombatInit(this.playerService.roomId, this.currentActivePlayer as Player, Actions.START_COMBAT);
        this.vsPopUpComponent.initiateFight();
    }

    escapeAction() {
        this.combatService.sendCombatAction(this.playerService.roomId, this.playerService.player as Player, Actions.ESCAPE);
    }

    attackAction() {
        this.combatService.sendCombatAction(this.playerService.roomId, this.playerService.player as Player, Actions.ATTACK);
    }

    showTurnPopup() {
        this._isTurnPopupVisible = true;
        setTimeout(() => {
            this._isTurnPopupVisible = false;
        }, POPUP_LENGTH);
    }

    quitGame() {
        this.playerService.quitGame();
    }

    nextTurn() {
        this.turnService.nextTurn();
    }
}
