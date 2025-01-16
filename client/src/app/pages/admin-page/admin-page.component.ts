import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-page',
  templateUrl: './admin-page.component.html',
  styleUrls: ['./admin-page.component.scss'],
})
export class AdminPageComponent {
  games: any[] = [];

 
  addNewGame(): void {
    alert("pas fini");
  }

  deleteGame(game: any): void {
    this.games = this.games.filter(g => g !== game);
  }
}
