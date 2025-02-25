import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, NavigationStart } from '@angular/router';
import { filter } from 'rxjs/operators';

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

    alert(message: string): void {
        this.snackBar.open(message, 'Fermer', {
            panelClass: ['error-snackbar'],
            verticalPosition: 'top',
        });
    }
}
