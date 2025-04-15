import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from '@app/components/header/header.component';
import { SocketService } from '@app/services/socket/socket.service';
import { filter } from 'rxjs/operators';
import { Routes } from '@app/enums/routes-enums';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    imports: [RouterOutlet, HeaderComponent],
    standalone: true,
})
export class AppComponent implements OnInit {
    showHeader = true;
    public isMuted = true; // Start muted by default
    private excludedRoutes: string[] = [Routes.Home, Routes.Game];
    private mainThemeAudio: HTMLAudioElement;
    private gameThemeAudio: HTMLAudioElement;
    private currentAudio: HTMLAudioElement | null = null;
    private audioInitialized = false; // Track if audio has been initialized

    constructor(
        private router: Router,
        private socketService: SocketService,
    ) {
        // Initialize audio elements
        this.mainThemeAudio = new Audio('/assets/audio/main-theme.mp3');
        this.gameThemeAudio = new Audio('/assets/audio/game-theme.mp3');
        
        // Set audio properties
        this.mainThemeAudio.loop = true;
        this.gameThemeAudio.loop = true;
        this.mainThemeAudio.volume = 0.5;
        this.gameThemeAudio.volume = 0.5;
        this.mainThemeAudio.muted = true; // Start muted
        this.gameThemeAudio.muted = true; // Start muted

        this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
            this.showHeader = !this.excludedRoutes.includes(this.router.url);
            this.handleBackgroundMusic();
        });
    }

    ngOnInit() {
        this.socketService.connect();
        this.initializeAudio(); // Initialize audio on component init
    }

    private initializeAudio() {
        if (this.audioInitialized) return;
        
        this.audioInitialized = true;
        // Set up the correct audio based on current route
        this.handleBackgroundMusic();
    }

    private handleBackgroundMusic() {
        // Stop current audio if playing
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
        }

        // Determine which audio to play based on route
        if (this.excludedRoutes.includes(this.router.url)) {
            this.currentAudio = this.gameThemeAudio;
        } else {
            this.currentAudio = this.mainThemeAudio;
        }

        // Apply current mute state
        if (this.currentAudio) {
            this.currentAudio.muted = this.isMuted;
            if (!this.isMuted) {
                this.currentAudio.play().catch(error => {
                    console.warn('Audio playback failed:', error);
                });
            }
        }
    }

    public toggleMute() {
        this.isMuted = !this.isMuted;
        if (!this.audioInitialized) {
            this.initializeAudio();
        }
        if (this.currentAudio) {
            this.currentAudio.muted = this.isMuted;
            if (!this.isMuted) {
                this.currentAudio.play().catch(error => {
                    console.warn('Audio playback failed:', error);
                });
            }
        }
    }
}