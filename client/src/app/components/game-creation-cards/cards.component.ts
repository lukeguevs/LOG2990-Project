import { Component, Input, OnInit } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Game } from '@app/classes/game-type';

enum GridSize {
    Large = 20,
    Medium = 15,
    Small = 10,
}

enum Nplayers {
    LargeGrid = 6,
    MediumGrid = 4,
    SmallGrid = 2,
}
@Component({
    selector: 'app-cards',
    imports: [MatTooltipModule],
    standalone: true,
    templateUrl: './cards.component.html',
    styleUrl: './cards.component.scss',
})
export class CardsComponent implements OnInit {
    @Input() gameData!: Game;
    gameModeImage: string;
    maxPlayers: number;
    playersIcon: string = 'assets/players.png';
    cardBG: string = 'assets/creationCardsBG.png';
    cardImageTest: string = 'assets/mapTest.png';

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
            case GridSize.Small:
                return Nplayers.SmallGrid;
            case GridSize.Medium:
                return Nplayers.MediumGrid;
            case GridSize.Large:
                return Nplayers.LargeGrid;
            default:
                return Nplayers.SmallGrid;
        }
    }
}
