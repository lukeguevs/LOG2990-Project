import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-vs-pop-up',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './vs-pop-up.component.html',
    styleUrl: './vs-pop-up.component.scss',
})
export class VsPopUpComponent {
    fireBackgroundPath: string = '/assets/fire-background.gif';
    isVisible: boolean = false;
}
