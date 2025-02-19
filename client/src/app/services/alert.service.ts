import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
    providedIn: 'root',
})
export class AlertService {
    constructor(private errorMessage: MatSnackBar) {}

    alert(message: string): void {
        this.errorMessage.open(message, 'Close', {
            panelClass: ['error-snackbar'],
            verticalPosition: 'top',
        });
    }
}
