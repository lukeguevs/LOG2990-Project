import { CommonModule } from '@angular/common';
import { HttpStatusCode } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CollapsibleMenuComponent } from '@app/components/collapsible-menu/collapsible-menu.component';
import { GameCardComponent } from '@app/components/game-card/game-card.component';
import { AdminService } from '@app/services/admin-service';
import { Game } from '@common/constants';

const REFRESH_INTERVAL = 10000;
const FORMAT_CHARACTERS = 19;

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

    filteredGames(mode: string): Game[] {
        return this.games.filter((game) => game.gameMode === mode);
    }

    formatGame(game: Game): Game {
        return {
            ...game,
            lastModified: game.lastModified ? game.lastModified.replace('T', ' ').slice(0, FORMAT_CHARACTERS) : 'N/A',
        };
    }

    ngOnInit(): void {
        this.fetchGames();
        sessionStorage.clear();
        setInterval(() => this.fetchGames(), REFRESH_INTERVAL);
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

    onEditGame(id: string): void {
        const gameToEdit = this.games.find((game) => game._id === id);
        if (gameToEdit) {
            this.adminService.getGameById(id).subscribe({
                next: () => {
                    sessionStorage.setItem('gameToEdit', JSON.stringify(gameToEdit));
                    this.router.navigate(['/map-editor']);
                },
                error: (err) => {
                    this.errorMessage = 'Error trying to edit game: ' + err.message;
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
                    this.errorMessage = 'Error deleting game:' + err.message;
                },
            });
        }
    }
}
