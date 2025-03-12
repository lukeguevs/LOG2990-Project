import { Component, HostListener } from '@angular/core';
import { DebugService } from '@app/services/debug-service/debug-service.service';
import { PlayerService } from '@app/services/player/player.service';
import { DebugState } from '@app/enums/Debug';

@Component({
    selector: 'app-debug',
    imports: [],
    templateUrl: './debug.component.html',
    standalone: true,
    styleUrl: './debug.component.scss',
})
export class DebugComponent {
    private debug: string = DebugState.OFF;
    constructor(
        private debugService: DebugService,
        private playerService: PlayerService,
    ) {
        this.debugService.getDebug().subscribe((isDebug) => {
            this.debug = isDebug ? DebugState.ON : DebugState.OFF;
        });
    }
    @HostListener('document:keydown.d')
    toggleDebug() {
        if (this.playerService.player.isHost) {
            this.debugService.toggleDebug(this.playerService.roomId);
        }
    }
    getDebug() {
        return this.debug;
    }
}
