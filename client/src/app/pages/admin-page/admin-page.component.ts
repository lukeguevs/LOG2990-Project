import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-page',
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.scss'],
})

export class AdminPageComponent {
  games: any[] = [];

  addNewGame(): void {
    const newGame = {
      imageUrl: 'path/to/image.png',
      name: `New Game ${this.games.length + 1}`,
      size: '10x10',
      lastModified: new Date().toLocaleDateString(),
    };

    this.games.push(newGame);
    console.log(this.games);
  }
}
