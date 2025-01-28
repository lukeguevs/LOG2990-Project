import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'loading-page',
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule],
})

export class LoadingPageComponent {
    accessCode: string = Math.floor(1000 + Math.random() * 9000).toString();
    isLoading: boolean = true;
    loadingDots: string = '';

    constructor() {
        setInterval(() => {
            this.loadingDots = this.loadingDots.length < 3 ? this.loadingDots + '.' : '';
        }, 500);
    }

    addVirtualPlayer(): void {
        alert('Joueur virtuel ajouté');
    }

    leaveGame(): void {
        alert('Partie commencée');
    }
}