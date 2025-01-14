import { Component } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { HeaderComponent } from '@app/components/header/header.component';
import { filter } from 'rxjs/operators';
import { NgIf } from '@angular/common';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    imports: [RouterOutlet, HeaderComponent, NgIf],
    standalone: true,
})
export class AppComponent {
    showHeader = true;
    excludedRoutes = ['/home'];
    constructor(private router: Router) {
        // Subscribe to router events to detect route changes
        this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
            this.showHeader = !this.excludedRoutes.includes(this.router.url);
        });
    }
}
