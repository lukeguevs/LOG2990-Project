import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { CardsComponent } from '@app/components/cards/cards.component';
@Component({
    selector: 'app-game-creation-page',
    imports: [CardsComponent, NgFor],
    standalone: true,
    templateUrl: './game-creation-page.component.html',
    styleUrl: './game-creation-page.component.scss',
})
export class GameCreationPageComponent {
    cards = [
        { title: 'Card 1', description: 'Description 1', image: 'assets/mapTest.png' },
        { title: 'Card 2', description: 'Description 2', image: 'assets/mapTest.png' },
        { title: 'Card 3', description: 'Description 3', image: 'assets/mapTest.png' },
        { title: 'Card 1', description: 'Description 1', image: 'assets/mapTest.png' },
        { title: 'Card 2', description: 'Description 2', image: 'assets/mapTest.png' },
        { title: 'Card 3', description: 'Description 3', image: 'assets/mapTest.png' },
        { title: 'Card 1', description: 'Description 1', image: 'assets/mapTest.png' },
        { title: 'Card 2', description: 'Description 2', image: 'assets/mapTest.png' },
        { title: 'Card 3', description: 'Description 3', image: 'assets/mapTest.png' },
    ];
}
