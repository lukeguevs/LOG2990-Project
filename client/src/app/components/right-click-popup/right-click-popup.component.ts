import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Player } from '@common/interfaces';
import { AVATARS } from '@common/avatar';
import { DebugService } from '@app/services/debug-service/debug-service.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-right-click-popup',
    templateUrl: './right-click-popup.component.html',
    styleUrls: ['./right-click-popup.component.scss'],
    standalone: true,
})
export class RightClickPopupComponent implements OnInit {
    playerImage: string | undefined = undefined;
    displayText: string | undefined = undefined;

    constructor(
        private dialogRef: MatDialogRef<RightClickPopupComponent>,
        private debugService: DebugService,
        @Inject(MAT_DIALOG_DATA) public data: string | Player,
    ) {
        this.debugService.isDebug.pipe(takeUntilDestroyed()).subscribe((isDebug) => {
            if (isDebug) {
                this.onClose();
            }
        });
    }

    ngOnInit(): void {
        if (this.isPlayerData(this.data)) {
            this.playerImage = this.getPlayerImage(this.data);
            this.displayText = this.data.name;
        } else {
            this.displayText = this.data;
        }
    }

    isPlayerData(data: string | Player): data is Player {
        return (data as Player).avatar !== undefined;
    }

    getPlayerImage(player: Player): string {
        return player.avatar ? AVATARS.find((avatar) => avatar.name === player.avatar)?.icon ?? AVATARS[0].icon : AVATARS[0].icon;
    }

    onClose(): void {
        this.dialogRef.close();
    }

    onBackdropClick(): void {
        this.dialogRef.close();
    }
}
