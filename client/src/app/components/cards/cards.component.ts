import { Component, Input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-cards',
    imports: [MatTooltipModule],
    standalone: true,
    templateUrl: './cards.component.html',
    styleUrl: './cards.component.scss',
})
export class CardsComponent {
    readonly N_PLAYERS_LARGE_GRID = 6;
    readonly N_PLAYERS_MEDIUM_GRID = 4;
    readonly N_PLAYERS_SMALL_GRID = 2;

    playersIcon: string = 'assets/players.png';
    cardBG:string = 'assets/creationCardsBG.png';
    cardBorder:string = 'assets/creationCardsBorder.png';

    @Input() gameData!: {
        title: string;
        description: string;
        image: string;
        gameMode: string;
        size: string;
        maxPlayers: number;
        gameModeImage: string;
    };
    ngOnInit(): void {
        this.gameData.gameModeImage = this.getGameModeImage(this.gameData.gameMode);
        this.gameData.maxPlayers = this.getMaxPlayers(this.gameData.size);
    }

    getGameModeImage(gameMode: string): string {
        switch (gameMode) {
            case 'CTF':
                return 'assets/ctf.png';
            case 'classic':
                return 'assets/classic.png';
            default:
                return 'assets/classic.png';
        }
    }

    getMaxPlayers(size: string): number {
        switch (size) {
            case 's':
                return this.N_PLAYERS_SMALL_GRID;
            case 'm':
                return this.N_PLAYERS_MEDIUM_GRID;
            case 'l':
                return this.N_PLAYERS_LARGE_GRID;
            default:
                return this.N_PLAYERS_SMALL_GRID;
        }
    }
}
