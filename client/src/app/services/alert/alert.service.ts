import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarRef, TextOnlySnackBar } from '@angular/material/snack-bar';
import { Router, NavigationStart } from '@angular/router';
import { filter } from 'rxjs/operators';
import { LONGER_SNACKBAR_TIME, SNACKBAR_TIME } from '@common/constants';

@Injectable({
    providedIn: 'root',
})
export class AlertService {
    constructor(
        private snackBar: MatSnackBar,
        private router: Router,
    ) {
        this.router.events.pipe(filter((event) => event instanceof NavigationStart)).subscribe(() => {
            this.snackBar.dismiss();
        });
    }

    alert(message: string | unknown): void {
        const displayMessage = typeof message === 'string' ? message : JSON.stringify(message);

        this.snackBar.open(displayMessage, 'Fermer', {
            panelClass: ['error-snackbar'],
            verticalPosition: 'top',
        });
    }

    notify(message: string | unknown): MatSnackBarRef<TextOnlySnackBar> {
        const displayMessage = typeof message === 'string' ? message : JSON.stringify(message);

        const snackBarRef = this.snackBar.open(displayMessage, 'Fermer', {
            panelClass: ['settings-tooltip'],
            verticalPosition: 'top',
            duration: SNACKBAR_TIME,
        });

        setTimeout(() => {
            snackBarRef.dismiss();
        }, SNACKBAR_TIME);

        return snackBarRef;
    }

    announceWinner(message: string | object): MatSnackBarRef<TextOnlySnackBar> {
        const displayMessage = typeof message === 'string' ? message : JSON.stringify(message);
    
        const snackBarRef = this.snackBar.open(displayMessage, 'Fermer', {
            panelClass: ['winner-snackbar'],
            verticalPosition: 'top',
            duration: LONGER_SNACKBAR_TIME,
        });
    
        setTimeout(() => {
            snackBarRef.dismiss();
        }, LONGER_SNACKBAR_TIME);
    
        return snackBarRef;
    }
}
