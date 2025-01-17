import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { GameCardComponent } from '@app/components/game-card/game-card.component';

@Component({
  selector: 'app-admin-page',
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.scss'],
  imports: [GameCardComponent, CommonModule], 
})

export class AdminPageComponent {
  games: any[] = [];

  addNewGame(): void {
    const newGame = {
      imageUrl: 'path/to/default-image.jpg',
      name: 'New Game',
      size: '100 MB',
      lastModified: new Date().toISOString().split('T')[0],
    };
    this.games.push(newGame);
  }

  onEditGame(index: number): void {
    alert(`Edit game at index ${index}`);
  }

  onHideGame(index: number): void {
    alert(`Hide game at index ${index}`);
  }

  onDeleteGame(index: number): void {
    this.games.splice(index, 1);
  }
}
