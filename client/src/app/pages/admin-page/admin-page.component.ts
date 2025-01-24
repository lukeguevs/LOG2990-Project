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
    
    // addNewGame(): void {
    //     const newGame: Game = {
    //         _id: (this.games.length + 1).toString(),
    //         name: 'New Game ' + (this.games.length + 1),
    //         description: 'Description',
    //         gridSize: '10x10',
    //         gameMode: 'CTF',
    //         lastModified: new Date().toISOString().split('T')[0],
    //         isHidden: false,
    //         imagePayload: 'assets/logo.png',
    //     };
    //     this.games.push(newGame);
    // }

    onEditGame(index: number): void {
        // const gameToEdit = this.games[index];
        // this.adminService.getGameById(gameToEdit._id).subscribe({
        //     next: () => {
        //         sessionStorage.setItem('gameToEdit', JSON.stringify(gameToEdit));
        //     },
        //     error: (err) => {
        //         console.error('Error trying to edit game:', err);
        //     }
        // })
    }

    onHideGame(index: number): void {
        const gameToHide = this.games[index];
        this.adminService.updateGameVisibility(gameToHide._id, !gameToHide.isHidden).subscribe({
            next: () => {
                this.games[index].isHidden = !gameToHide.isHidden;
            },
            error: (err) => {
                console.error('Error updating game visibility:', err);
            },
        });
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

    filteredGames(mode: string) {
        return this.games.filter((game) => game.gameMode === mode);
    }
}
