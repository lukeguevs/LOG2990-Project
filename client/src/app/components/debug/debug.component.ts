import { Component, HostListener } from '@angular/core';
import { DebugService } from '@app/services/debug-service/debug-service.service';
import { PlayerService } from '@app/services/player/player.service';

@Component({
    selector: 'app-debug',
    imports: [],
    templateUrl: './debug.component.html',
    standalone: true,
    styleUrl: './debug.component.scss',
})
export class DebugComponent {
    private debug: string;
    constructor(
        private debugService: DebugService,
        private playerService: PlayerService,
    ) {
        this.debug = 'activé';
    }
    @HostListener('document:keydown.d')
    toggleDebug() {
        if (this.playerService.player.isHost) {
            this.debugService.toggleDebug(this.playerService.roomId);
            this.debug = this.debugService.getDebug() ? 'activé' : 'désactivé';
        }
    }
    getDebug() {
        return this.debug;
    }
}
