import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';

@Component({
    selector: 'loading-page',
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule, PlayerCardComponent],
})

export class LoadingPageComponent {
    accessCode: string = Math.floor(1000 + Math.random() * 9000).toString();
    isLoading: boolean = true;
    loadingDots: string = '';
    players: any[] = [];
    maxPlayers: number = 6;
    minPlayers: number = 2;

    constructor() {
        setInterval(() => {
            this.loadingDots = this.loadingDots.length < 3 ? this.loadingDots + '.' : '';
        }, 500);
    }

    ngOnInit() {
        this.checkLoadingState();
    }

    checkLoadingState() {
        if (this.players.length == this.maxPlayers) {
          this.isLoading = false;
        }
        else this.isLoading = true;
      }

    addVirtualPlayer(): void {
        if (this.players.length < this.maxPlayers) {
            this.players.push({ image: "", name: 'Joueur virtuel ' + (this.players.length + 1)});
            this.checkLoadingState();
        }
    }

    startGame(): void {
        alert('Partie commencée');
    }

    onKick(player: any): void {
        const playerToKickIndex = this.players.findIndex((p) => p === player);
    
        if (playerToKickIndex !== -1) {
            this.players.splice(playerToKickIndex, 1);
        }
        this.checkLoadingState();
    }
    
}