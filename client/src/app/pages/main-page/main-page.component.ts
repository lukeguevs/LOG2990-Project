import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-main-page',
    templateUrl: './main-page.component.html',
    styleUrls: ['./main-page.component.scss'],
    imports: [RouterLink],
    standalone: true,
})
export class MainPageComponent implements OnInit, OnDestroy {
    // private bgMusic: HTMLAudioElement | null = null;

    ngOnInit() {
    //     // Create audio element
    //     this.bgMusic = new Audio('assets/audio/main-page-audio.mp3');
    //     this.bgMusic.loop = true;

    //     // Try to play immediately (will fail in most browsers without user interaction)
    //     this.bgMusic.play().catch(() => {
    //         // Fallback: Start playing after any user interaction
    //         const startOnInteraction = () => {
    //             this.bgMusic?.play();
    //             window.removeEventListener('click', startOnInteraction);
    //         };
    //         window.addEventListener('click', startOnInteraction);
    //     });
    }

    ngOnDestroy() {
    //     if (this.bgMusic) {
    //         this.bgMusic.pause();
    //         this.bgMusic = null;
    //     }
    }
}
