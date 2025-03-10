import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatSnackBarRef, TextOnlySnackBar } from '@angular/material/snack-bar';
import { ActiveGridComponent } from '@app/components/active-grid/active-grid.component';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { PlayerPanelComponent } from '@app/components/player-panel/player-panel.component';
import { TimerComponent } from '@app/components/timer/timer.component';
import { AlertService } from '@app/services/alert/alert.service';
import { GameOverService } from '@app/services/game-over/game-over-service';
import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { POPUP_LENGTH } from '@common/constants';
import { Grid, Player } from '@common/interfaces';
import { combineLatest, Subscription } from 'rxjs';
@Component({
    selector: 'app-active-game-page',
    templateUrl: './active-game-page.component.html',
    styleUrls: ['./active-game-page.component.scss'],
    imports: [ActiveGridComponent, GameChatComponent, TimerComponent, PlayerPanelComponent],
    standalone: true,
})
export class ActiveGamePageComponent implements OnInit, OnDestroy {
    isSaving: boolean = false;
    players: Player[] | null = [];
    isTurnPopupVisible: boolean = false;
    isMyTurn: boolean = false;
    gameOver: boolean = false;

    private turnSubscription: Subscription;
    private gameOverSubscription: Subscription;

    constructor(
        private playerMovementService: PlayerMovementService,
        private socketService: SocketService,
        private turnService: TurnService,
        private gameOverService: GameOverService,
        private alertService: AlertService,
    ) {}
    ngOnInit() {
        // nécessaire d'avoir la variable vide pour bien suivre le current turn.
        // eslint-disable-next-line no-unused-vars
        this.turnSubscription = combineLatest([this.turnService.getCurrentTurn(), this.turnService.blockPlaying]).subscribe(([_, blockPlaying]) => {
            this.isMyTurn = this.turnService.isMyTurn();
            if (this.isMyTurn && !blockPlaying) {
                this.showTurnPopup();
            }
        });

        this.gameOverSubscription = combineLatest([this.gameOverService.getGameOverStatus(), this.gameOverService.getWinner()]).subscribe(
            ([isGameOver, winner]) => {
                if (isGameOver && winner) {
                    let snackBarRef: MatSnackBarRef<TextOnlySnackBar>;
                    if (this.turnService.getPlayer().id === winner.id) snackBarRef = this.alertService.announceWinner('VOUS AVEZ GAGNÉ!!!');
                    else snackBarRef = this.alertService.announceWinner(`Partie terminee, le gagnant est: ${winner.name}!`);

                    snackBarRef.afterDismissed().subscribe(() => {
                        this.gameOverService.resetGameOverState();
                        this.socketService.disconnect();
                    });
                }
            },
        );
    }

    ngOnDestroy() {
        if (this.turnSubscription) {
            this.turnSubscription.unsubscribe();
        }
        if (this.gameOverSubscription) {
            this.gameOverSubscription.unsubscribe();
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
