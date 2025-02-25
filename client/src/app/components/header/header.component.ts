import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { PlayerService } from '@app/services/player.service';

@Component({
    selector: 'app-header',
    standalone: true,
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
    imports: [RouterLink]
})
export class HeaderComponent {
    constructor(
        private router: Router,
        private playerService: PlayerService,
    ) {}
    goHome() {
        this.router.navigate(['/home']).then(() => this.playerService.quitGame());
    }
}
