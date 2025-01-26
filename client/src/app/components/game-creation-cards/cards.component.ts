import { Component, Input, OnInit } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-cards',
    imports: [MatTooltipModule],
    standalone: true,
    templateUrl: './cards.component.html',
    styleUrl: './cards.component.scss',
})
export class CardsComponent implements OnInit {
    @Input() gameData: {
        title: string;
        description: string;
        image: string;
        gameMode: string;
        size: string;
        maxPlayers: number;
        gameModeImage: string;
    } = {
        title: '',
        description: '',
        image: '',
        gameMode: 'classic',
        size: 'm',
        maxPlayers: 4,
        gameModeImage: '',
    };
    readonly nPlayersLargeGrid = 6;
    readonly nPlayersMediumGrid = 4;
    readonly nPlayersSmallGrid = 2;

    playersIcon: string = 'assets/players.png';
    cardBG: string = 'assets/creationCardsBG.png';
    cardBorder: string = 'assets/creationCardsBorder.png';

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
                return this.nPlayersSmallGrid;
            case 'm':
                return this.nPlayersMediumGrid;
            case 'l':
                return this.nPlayersLargeGrid;
            default:
                return this.nPlayersSmallGrid;
        }
    }
}
