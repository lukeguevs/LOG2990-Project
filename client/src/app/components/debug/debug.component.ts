import { Component, HostListener, OnDestroy } from '@angular/core';
import { DebugService } from '@app/services/debug-service/debug-service.service';
import { PlayerService } from '@app/services/player/player.service';
import { DebugState } from '@app/enums/Debug';
import { Subject, takeUntil } from 'rxjs';

@Component({
    selector: 'app-debug',
    imports: [],
    templateUrl: './debug.component.html',
    standalone: true,
    styleUrl: './debug.component.scss',
})
export class DebugComponent implements OnDestroy {
    private debug: string = DebugState.OFF;
    private destroy$ = new Subject<void>();
    constructor(
        private debugService: DebugService,
        private playerService: PlayerService,
    ) {
        this.debugService
            .getDebug()
            .pipe(takeUntil(this.destroy$))
            .subscribe((isDebug) => {
                this.debug = isDebug ? DebugState.ON : DebugState.OFF;
            });
    }
    @HostListener('document:keydown.d')
    toggleDebug() {
        if (this.playerService.player.isHost) {
            this.debugService.toggleDebug(this.playerService.roomId);
        }
    }
    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }

    getDebug() {
        return this.debug;
    }
}
