import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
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
export class AdminPageComponent implements OnInit {
    games: Game[] = [];
    errorMessage: string = '';

    constructor(
      private adminService: AdminService,
      private router: Router,
    ) {}

    filteredGames(mode: string) {
        return this.games
            .filter((game) => game.gameMode === mode)
            //.sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime());
    }

    ngOnInit(): void {
        this.fetchGames();
        sessionStorage.clear();
    }

    fetchGames(): void {
        this.adminService.getAllGames().subscribe({
            next: (data) => {
                this.games = data;
            },
            error: (err) => {
                this.errorMessage = err;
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

    onEditGame(id: string): void {
        const gameToEdit = this.games.find((game) => game._id === id);
        if (gameToEdit) {
            this.adminService.getGameById(id).subscribe({
                next: () => {
                    sessionStorage.setItem('gameToEdit', JSON.stringify(gameToEdit));
                    this.router.navigate(['/map-editor']);
                },
                error: (err) => {
                    this.errorMessage = 'Error trying to edit game: ' + err;
                },
            });
        }
    }

    onHideGame(id: string): void {
        const gameToHide = this.games.find((game) => game._id === id);
        if (gameToHide) {
            this.adminService.updateVisibility(id).subscribe({
                next: () => {
                    gameToHide.isHidden = !gameToHide.isHidden;
                },
                error: (err) => {
                    this.errorMessage = 'Error updating game visibility: ' + err.message;
                },
            });
        }
    }

    onDeleteGame(id: string): void {
        const gameToDelete = this.games.find((game) => game._id === id);
        const gameToDeleteIndex = this.games.findIndex((game) => game._id === id);
        if (gameToDelete) {
            this.filteredGames(gameToDelete.gameMode).splice(gameToDeleteIndex, 1);

            this.adminService.deleteGame(gameToDelete._id).subscribe({
                next: () => {
                    this.games.splice(gameToDeleteIndex, 1);
                },
                error: (err) => {
                    this.errorMessage = 'Error deleting game:' + err;
                },
            });
        }
    }
}
