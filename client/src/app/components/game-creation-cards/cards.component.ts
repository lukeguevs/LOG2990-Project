import { Component, EventEmitter, Input, OnInit, Output, OnDestroy } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AdminService } from '@app/services/admin-service';
import { GameSizes, Players } from '@common/constants';
import { HttpMessage } from '@common/httpMessage';
import { Game } from '@common/interfaces';
import { SocketService } from '@app/services/socket.service';
import { Subscription } from 'rxjs';
import { PlayerService } from '@app/services/player.service';
import { GameRoomEvents } from '@common/gateway-events';
import { AlertService } from '@app/services/alert.service';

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
    maxPlayers: number;
    playersIcon: string = 'assets/players.png';
    private connectionSubscription: Subscription;
    cardBackGround: string = 'assets/creation_cards_back_ground.png';

    constructor(
        private adminService: AdminService,
        private playerService: PlayerService,
        private socketService: SocketService,
        private alertService: AlertService,
    ) {}

    ngOnInit(): void {
        this.gameModeImage = this.getGameModeImage(this.gameData.gameMode);
        this.maxPlayers = this.getMaxPlayers(this.gameData.gridSize);
        this.connectionSubscription = this.socketService.isConnected().subscribe((connected) => {
            if (!connected) {
                this.socketService.connect();
            }
        });
    }
    ngOnDestroy(): void {
        if (this.connectionSubscription) {
            this.connectionSubscription.unsubscribe();
        }
        this.socketService.off(GameRoomEvents.CodeValidation);
    }

    getGameModeImage(gameMode: string): string {
        switch (gameMode) {
            case 'CTF':
                return 'assets/ctf.png';
            case 'classique':
                return 'assets/classic.png';
            default:
                return 'assets/classic.png';
        }
    }

    getMaxPlayers(size: number): number {
        switch (size) {
            case GameSizes.SMALL:
                return Players.SMALL_MAP;
            case GameSizes.MED:
                return Players.MED_MAP;
            case GameSizes.BIG:
                return Players.BIG_MAP;
            default:
                return Players.SMALL_MAP;
        }
    }
    onCardClick(): void {
        this.adminService.getGameById(this.gameData._id).subscribe({
            next: (game) => {
                if (game.isHidden) {
                    this.alertService.alert("Le jeu n'est plus visible.");
                    this.gameUpdated.emit();
                } else {
                    this.playerService.createGame(game._id);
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
