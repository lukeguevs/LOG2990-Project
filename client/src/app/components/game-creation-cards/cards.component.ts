import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { Game } from '@app/classes/game-type';
import { AdminService } from '@app/services/admin-service';

const NOT_FOUND = 404;
const SMALL_GRID_SIZE = 10;
const MEDIUM_GRID_SIZE = 15;
const LARGE_GRID_SIZE = 20;
const N_PLAYERS_SMALL_GRID = 2;
const N_PLAYERS_MEDIUM_GRID = 4;
const N_PLAYERS_LARGE_GRID = 6;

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
    cardBG: string = 'assets/creationCardsBG.png';
    cardImageTest: string = 'assets/mapTest.png';

    constructor(
        private adminService: AdminService,
        private router: Router,
    ) {}

    ngOnInit(): void {
        this.gameModeImage = this.getGameModeImage(this.gameData.gameMode);
        this.maxPlayers = this.getMaxPlayers(this.gameData.gridSize);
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
            case SMALL_GRID_SIZE:
                return N_PLAYERS_SMALL_GRID;
            case MEDIUM_GRID_SIZE:
                return N_PLAYERS_MEDIUM_GRID;
            case LARGE_GRID_SIZE:
                return N_PLAYERS_LARGE_GRID;
            default:
                return N_PLAYERS_SMALL_GRID;
        }
    }
    onCardClick(): void {
        this.adminService.getGameById(this.gameData._id).subscribe({
            next: (game) => {
                if (game.isHidden) {
                    alert("Le jeu n'est plus visible.");
                    this.gameUpdated.emit();
                } else {
                    this.router.navigate(['/character-selection']);
                }
            },
            error: (err) => {
                if (err.status === NOT_FOUND) {
                    alert("Le jeu n'existe plus.");
                    this.gameUpdated.emit();
                } else {
                    alert(err);
                }
            },
        });
    }
}
