import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SNACKBAR_TIME } from '@common/constants';

@Component({
    selector: 'app-winner-announcement',
    templateUrl: './winner-announcement-popup.component.html',
    standalone: true,
})
export class WinnerAnnouncementComponent implements OnInit {
    constructor(
        public dialogRef: MatDialogRef<WinnerAnnouncementComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { message: string },
    ) {}

    ngOnInit(): void {
        setTimeout(() => this.close(), SNACKBAR_TIME);
    }

    close(): void {
        this.dialogRef.close();
    }
}
