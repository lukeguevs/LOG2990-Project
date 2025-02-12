import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { AdminService } from '@app/services/admin-service';
import { GameSizes, Players } from '@common/constants';
import { HttpMessage } from '@common/httpMessage';
import { Game } from '@common/interfaces';
import { SocketService } from '@app/services/socket.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-cards',
    imports: [MatTooltipModule],
    standalone: true,
    templateUrl: './cards.component.html',
    styleUrl: './cards.component.scss',
})
export class CardsComponent implements OnInit {
    @Input() gameData!: Game;
    @Output() gameUpdated = new EventEmitter<void>();

    gameModeImage: string;
    maxPlayers: number;
    playersIcon: string = 'assets/players.png';
    cardBG: string = 'assets/creation_cards_bg.png';
    cardImageTest: string = 'assets/map_test.png';
    private connectionSubscription: Subscription;

    constructor(
        private adminService: AdminService,
        private router: Router,
        private socketService: SocketService
    ) {}

    ngOnInit(): void {
        this.gameModeImage = this.getGameModeImage(this.gameData.gameMode);
        this.maxPlayers = this.getMaxPlayers(this.gameData.gridSize);
        this.connectionSubscription = this.socketService.isConnected().subscribe(
            connected => {
                if (!connected) {
                    this.socketService.connect();
                }
            }
        );
    }
    ngOnDestroy(): void {
        if (this.connectionSubscription) {
            this.connectionSubscription.unsubscribe();
        }
        this.socketService.off('codeValidation');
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
                    alert("Le jeu n'est plus visible.");
                    this.gameUpdated.emit();
                } else {
                    this.socketService.createGame(game._id).then((response) =>  {
                        console.log('createGame response received:', response);
                        if (response.roomId) {
                            this.router.navigate(['/stats', response.roomId]);
                        } else {
                            console.error('Invalid response:', response);
                            alert('Failed to create game: Invalid response from server')
                        }
                    });
                }
            },
            error: (err) => {
                if (err.status === HttpMessage.NOT_FOUND) {
                    alert("Le jeu n'existe plus.");
                    this.gameUpdated.emit();
                } else {
                    alert(err);
                }
            },
        });
    }
}
