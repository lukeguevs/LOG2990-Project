import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Player } from '@common/interfaces';
import { AVATARS } from '@common/avatar'; // Assuming you have this for avatars

@Component({
    selector: 'app-right-click-popup',
    templateUrl: './right-click-popup.component.html',
    styleUrls: ['./right-click-popup.component.scss'],
})
export class RightClickPopupComponent implements OnInit {
    playerImage: string | undefined = undefined;
    displayText: string | undefined = undefined;

    constructor(
        public dialogRef: MatDialogRef<RightClickPopupComponent>,
        @Inject(MAT_DIALOG_DATA) public data: string | Player,
    ) {}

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
