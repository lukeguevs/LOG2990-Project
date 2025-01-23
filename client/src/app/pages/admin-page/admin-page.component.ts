import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Game } from '@app/classes/game-type';
import { CollapsibleMenuComponent } from '@app/components/collapsible-menu/collapsible-menu.component';
import { GameCardComponent } from '@app/components/game-card/game-card.component';
import { AdminService } from '@app/services/admin-service';

@Component({
    selector: 'app-admin-page',
    templateUrl: './admin-page.component.html',
    styleUrls: ['./admin-page.component.scss'],
    standalone: true,
    imports: [CommonModule, RouterLink, GameCardComponent, CollapsibleMenuComponent],
})
export class AdminPageComponent {
    games: Game[] = [];

    constructor(private adminService: AdminService) {}

    ngOnInit(): void {
        this.fetchGames();
    }

    fetchGames(): void {
        this.adminService.getAllGames().subscribe({
            next: (data) => {
                this.games = data;
            },
            error: (err) => {
                console.error('Error fetching games:', err);
            },
        });
    }
    
    addNewGame(): void {
        const newGame: Game = {
            _id: (this.games.length + 1).toString(),
            name: 'New Game ' + (this.games.length + 1),
            description: 'Description',
            gridSize: '10x10',
            gameMode: 'CTF',
            lastModified: new Date().toISOString().split('T')[0],
            isHidden: false,
            imagePayload: 'assets/logo.png',
        };
        this.games.push(newGame);
    }

    filteredGames(mode: string) {
        return this.games.filter((game) => game.gameMode === mode);
    }

    onEditGame(index: number): void {
        console.log(`Edit game at index ${index}`);
    }

    onHideGame(index: number): void {
        console.log(`Hide game at index ${index}`);
    }

    onDeleteGame(index: number): void {
        const gameToDelete = this.games[index];
        this.games.splice(index, 1);
        
        this.adminService.deleteGame(gameToDelete._id).subscribe({
            next: () => {
                this.games.splice(index, 1);
            },
            error: (err) => {
                console.error('Error deleting game:', err);
            },
        });
    }
}
