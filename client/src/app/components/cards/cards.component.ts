import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-cards',
    imports: [],
    standalone: true,
    templateUrl: './cards.component.html',
    styleUrl: './cards.component.scss',
})
export class CardsComponent {
    @Input() data!: { title: string; description: string; image: string };
}
