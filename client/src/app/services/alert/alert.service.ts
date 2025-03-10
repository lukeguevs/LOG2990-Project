import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, NavigationStart } from '@angular/router';
import { filter } from 'rxjs/operators';


export const SNACKBAR_TIME: number = 3000;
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

    notify(message: string | unknown): void {
        const displayMessage = typeof message === 'string' ? message : JSON.stringify(message);

        const snackBarRef = this.snackBar.open(displayMessage, 'Fermer', {
            panelClass: ['settings-tooltip'],
            verticalPosition: 'top',
            duration: SNACKBAR_TIME, 
        });
        
        setTimeout(() => {
            snackBarRef.dismiss();
        }, SNACKBAR_TIME);
    }

}
