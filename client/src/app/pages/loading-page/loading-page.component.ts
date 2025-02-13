import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';
import { avatars } from '@common/avatar';
import { Player } from '@common/constants';
import { ChangeDetectorRef } from '@angular/core';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3000'; // Remplace par ton URL backend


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
    socket = io(SOCKET_URL);

    constructor(private cdr: ChangeDetectorRef) {
        setInterval(() => {
            this.loadingDots = this.loadingDots.length < N_LOADING_DOTS ? this.loadingDots + '.' : '';
        }, LOADING_DOTS_INTERVAL);
    }    

    ngOnInit() {
        // this.socket.emit('joinRoom', { accessCode });
    
        // this.socket.on('updatePlayers', (players: Player[]) => {
        //     this.players = players;
        //     this.setHostForFirstPlayer();
        //     this.checkLoadingState();
        // });
    
        // this.socket.on('playerKicked', (data) => {
        //     if (data.kickedPlayer === this.currentPlayerId) {
        //         alert('Vous avez été exclu de la salle.');
        //         // Redirige vers la page d'accueil
        //     }
        // });
    
        // this.socket.on('lockStateChanged', (isLocked: boolean) => {
        //     this.isLocked = isLocked;
        // });
    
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
            if (this.nAvatar == 12) this.nAvatar = 0;
            const newPlayer = { 
                id: Math.random().toString(),
                avatar: avatars[this.nAvatar++], 
                name: 'Joueur virtuel ' + (this.players.length + 1), 
                isHost: false 
            };
            this.players.push(newPlayer);
            //this.socket.emit('addPlayer', { accessCode, player: newPlayer });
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
            //this.socket.emit('toggleLock', { accessCode, isLocked: this.isLocked });
        }
    }

    onKick(player: unknown): void {
        const playerToKick = this.players.find((p) => p === player);
        const playerToKickIndex = this.players.findIndex((p) => p === player);

        if (playerToKick) {
            this.players.splice(playerToKickIndex, 1);
            //this.socket.emit('kickPlayer', { accessCode, playerId: playerToKick.id });
        }
        this.checkLoadingState();
    }
    
    get gridColumns(): string {
        return `repeat(${Math.max(this.minPlayers, Math.ceil(this.maxPlayers / 2))}, 1fr)`;
    }
}