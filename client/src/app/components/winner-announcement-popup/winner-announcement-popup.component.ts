import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
    selector: 'app-winner-announcement',
    templateUrl: './winner-announcement-popup.component.html',

})
export class WinnerAnnouncementComponent {
    constructor(
        public dialogRef: MatDialogRef<WinnerAnnouncementComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { message: string }
    ) {
        setTimeout(() => this.dialogRef.close(), 3000); 
    }
}