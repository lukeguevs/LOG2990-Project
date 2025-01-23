import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Game } from '@app/classes/game-type';
import { GameCardComponent } from '@app/components/game-card/game-card.component';
import { CollapsibleMenuComponent } from '@app/components/collapsible-menu/collapsible-menu.component';

@Component({
    selector: 'app-admin-page',
    templateUrl: './admin-page.component.html',
    styleUrls: ['./admin-page.component.scss'],
    standalone: true,
    imports: [CommonModule, RouterLink, GameCardComponent, CollapsibleMenuComponent],
})
export class AdminPageComponent {
    games: Game[] = [];

    addNewGame(): void {
        const newGame: Game = {
            image: 'assets/logo.png',
            name: 'New Game ' + (this.games.length + 1),
            size: '10x10',
            mode: 'CTF',
            lastModified: new Date().toISOString().split('T')[0],
            isHidden: false,
            gameDescription: 'Description',
        };
        this.games.push(newGame);
    }

    filteredGames(mode: string) {
        return this.games.filter((game) => game.mode === mode);
    }

    onEditGame(index: number): void {
        console.log(`Edit game at index ${index}`);
    }

    onHideGame(index: number): void {
        console.log(`Hide game at index ${index}`);
    }

    onDeleteGame(index: number): void {
        this.games.splice(index, 1);
    }
}
