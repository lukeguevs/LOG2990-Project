import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';
import { avatars } from '@common/avatar';
import { Player } from '@common/constants';
import { ChangeDetectorRef } from '@angular/core';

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
    isLocked: boolean = false;
    isLoading: boolean = true;
    loadingDots: string = '';
    players: Player[] = [];
    minPlayers: number = PLAYER_MIN;
    maxPlayers: number = PLAYER_MAX;
    nAvatar: number = 0;

    constructor(private cdr: ChangeDetectorRef) {
        setInterval(() => {
            this.loadingDots = this.loadingDots.length < N_LOADING_DOTS ? this.loadingDots + '.' : '';
        }, LOADING_DOTS_INTERVAL);
    }    

    ngOnInit() {
        this.checkLoadingState();
        this.setHostForFirstPlayer();
    }

    setHostForFirstPlayer() {
        this.players[0].isHost = true;
    }
    
    checkLoadingState() {
        if (this.players.length === this.maxPlayers) {
            this.isLoading = false;
            this.isLocked = true;
        } else {
            this.isLoading = true;
        }
        this.cdr.detectChanges();
    }
    

    addVirtualPlayer(): void {
        if (this.players.length < PLAYER_MAX) {
            this.players.push({ avatar: avatars[this.nAvatar++], name: 'Joueur virtuel ' + (this.players.length + 1), isHost: false });
            this.checkLoadingState();
            this.setHostForFirstPlayer();
        }
    }

    startGame(): void {
        alert('Partie commencée');
    }

    onLock() {
        if (this.players.length < this.maxPlayers) {
            this.isLocked = !this.isLocked;
        }
    }

    onKick(player: unknown): void {
        const playerToKickIndex = this.players.findIndex((p) => p === player);

        if (playerToKickIndex !== -1) {
            this.players.splice(playerToKickIndex, 1);
        }
        this.checkLoadingState();
    }
    
    get gridColumns(): string {
        return `repeat(${Math.max(this.minPlayers, Math.ceil(this.maxPlayers / 2))}, 1fr)`;
    }
}