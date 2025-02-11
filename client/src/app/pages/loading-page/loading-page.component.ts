import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';
import { avatars } from '@common/avatar';
import { Player } from '@common/constants';

const CODE_MIN = 1000;
const CODE_MAX = 9000;
const PLAYER_MIN = 2;
const PLAYER_MAX = 6;
const LOADING_DOTS_INTERVAL = 500;
const N_LOADING_DOTS = 3;

@Component({
    selector: 'app-loading-page',
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule, PlayerCardComponent],
})
export class LoadingPageComponent implements OnInit {
    accessCode: string = Math.floor(CODE_MIN + Math.random() * CODE_MAX).toString();
    isLoading: boolean = true;
    loadingDots: string = '';
    players: Player[] = [];
    minPlayers: number = PLAYER_MIN;
    maxPlayers: number = PLAYER_MAX;

    constructor() {
        setInterval(() => {
            this.loadingDots = this.loadingDots.length < N_LOADING_DOTS ? this.loadingDots + '.' : '';
        }, LOADING_DOTS_INTERVAL);
    }

    ngOnInit() {
        this.checkLoadingState();
    }

    checkLoadingState() {
        if (this.players.length === PLAYER_MAX) {
            this.isLoading = false;
        } else this.isLoading = true;
    }

    addVirtualPlayer(): void {
        if (this.players.length < PLAYER_MAX) {
            this.players.push({ avatar: avatars[0], name: 'Joueur virtuel ' + (this.players.length + 1), isHost: false });
            this.checkLoadingState();
        }
    }

    startGame(): void {
        alert('Partie commencée');
    }

    onKick(player: unknown): void {
        const playerToKickIndex = this.players.findIndex((p) => p === player);

        if (playerToKickIndex !== -1) {
            this.players.splice(playerToKickIndex, 1);
        }
        this.checkLoadingState();
    }
}