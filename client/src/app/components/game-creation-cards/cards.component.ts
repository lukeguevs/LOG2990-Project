import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AdminService } from '@app/services/admin-service/admin-service';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerService } from '@app/services/player/player.service';
import { GameModes, GameSizes, Players } from '@common/enums';
import { HttpMessage } from '@common/http-message';
import { Game } from '@common/types';
import { Subject, takeUntil } from 'rxjs';
import { GameModeService } from '@app/services/game-mode/game-mode.service';

@Component({
    selector: 'app-cards',
    imports: [MatTooltipModule],
    standalone: true,
    templateUrl: './cards.component.html',
    styleUrl: './cards.component.scss',
})
export class CardsComponent implements OnInit, OnDestroy {
    @Input() gameData!: Game;
    @Output() gameUpdated = new EventEmitter<void>();

    gameModeImage: string;
    playersIcon: string = 'assets/players.png';
    cardBackGround: string = 'assets/creation_cards_back_ground.png';
    private _maxPlayers: number;
    private destroy$ = new Subject<void>();

    constructor(
        private adminService: AdminService,
        private playerService: PlayerService,
        private alertService: AlertService,
        private gameModeService: GameModeService,
    ) {}

    get maxPlayers(): number {
        return this._maxPlayers;
    }
    set maxPlayers(value: number) {
        this._maxPlayers = value;
    }

    ngOnInit(): void {
        this.gameModeImage = this.getGameModeImage(this.gameData.gameMode);
        this.maxPlayers = this.getMaxPlayers(this.gameData.gridSize);
    }
    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }

    getGameModeImage(gameMode: string): string {
        switch (gameMode) {
            case GameModes.CTF:
                return 'assets/ctf.png';
            case GameModes.CLASSIC:
                return 'assets/classic.png';
            default:
                return 'assets/classic.png';
        }
    }

    getMaxPlayers(size: number): number {
        switch (size) {
            case GameSizes.SMALL:
                return Players.SMALL_MAP;
            case GameSizes.MEDIUM:
                return Players.MED_MAP;
            case GameSizes.BIG:
                return Players.BIG_MAP;
            default:
                return Players.SMALL_MAP;
        }
    }
    onCardClick(): void {
        this.adminService
            .getGameById(this.gameData._id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (game) => {
                    if (game.isHidden) {
                        this.alertService.alert("Le jeu n'est plus visible.");
                        this.gameUpdated.emit();
                    } else {
                        this.playerService.createGame(game._id);
                        this.gameModeService.gameMode = game.gameMode as GameModes;
                    }
                },
                error: (err) => {
                    if (err.status === HttpMessage.NOT_FOUND) {
                        this.alertService.alert("Le jeu n'existe plus.");
                        this.gameUpdated.emit();
                    } else {
                        this.alertService.alert(err);
                    }
                },
            });
    }
}
