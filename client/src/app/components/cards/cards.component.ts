import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-cards',
    imports: [],
    standalone: true,
    templateUrl: './cards.component.html',
    styleUrl: './cards.component.scss',
})
export class CardsComponent {
    playersIcon: string = 'assets/players.png';
    @Input() gameData!: { title: string; description: string; image: string, gameMode: string, size: string, maxPlayers: number, gameModeImage: string };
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
            return 2;
          case 'm':
            return 4;
          case 'l':
            return 6;
        default:
            return 2;
        }
      }
}
