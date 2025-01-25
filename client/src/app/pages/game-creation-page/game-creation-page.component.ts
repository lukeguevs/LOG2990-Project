import { Component } from '@angular/core';
import { CardsComponent } from '@app/components/cards/cards.component';

@Component({
    selector: 'app-game-creation-page',
    imports: [CardsComponent],
    standalone: true,
    templateUrl: './game-creation-page.component.html',
    styleUrl: './game-creation-page.component.scss',
})
export class GameCreationPageComponent {
    cards = [
        { title: 'project two in the pocket wooooooooohoooooooo', description: 'UNe tres longue description  d un jeu super mega incroyable popopooooooooooooooo ', image: 'assets/mapTest.png', gameMode: "CTF", size: "s", gameModeImage: "", maxPlayers:0 },
        { title: 'Card 2', description: 'Description 2', image: 'assets/mapTest.png', gameMode: "classic", size: "m", gameModeImage: "", maxPlayers:0   },
        { title: 'Card 3', description: 'Description 3', image: 'assets/mapTest.png', gameMode: "CTF", size: "l", gameModeImage: "", maxPlayers:0    },
        { title: 'Card 1', description: 'Description 1', image: 'assets/mapTest.png', gameMode: "classic", size: "s", gameModeImage: "", maxPlayers:0    }, 
        { title: 'Card 2', description: 'Description 2', image: 'assets/mapTest.png', gameMode: "CTF", size: "m", gameModeImage: "", maxPlayers:0    },
        { title: 'Card 3', description: 'Description 3', image: 'assets/mapTest.png', gameMode: "classic", size: "l", gameModeImage: "", maxPlayers:0    },
        { title: 'Card 1', description: 'Description 1', image: 'assets/mapTest.png', gameMode: "CTF", size: "s", gameModeImage: "", maxPlayers:0    },
        { title: 'Card 2', description: 'Description 2', image: 'assets/mapTest.png', gameMode: "classic", size: "m", gameModeImage: "", maxPlayers:0     },
        { title: 'Card 3', description: 'Description 3', image: 'assets/mapTest.png', gameMode: "CTF", size: "l", gameModeImage: "", maxPlayers:0    },
    { title: 'project two in the pocket', description: 'UNe tres longue description  d un jeu super mega incroyable ', image: 'assets/mapTest.png', gameMode: "CTF", size: "s", gameModeImage: "", maxPlayers:0 },
    { title: 'Card 2', description: 'Description 2', image: 'assets/mapTest.png', gameMode: "classic", size: "m", gameModeImage: "", maxPlayers:0   },
    { title: 'Card 3', description: 'Description 3', image: 'assets/mapTest.png', gameMode: "CTF", size: "l", gameModeImage: "", maxPlayers:0    },
    { title: 'Card 1', description: 'Description 1', image: 'assets/mapTest.png', gameMode: "classic", size: "s", gameModeImage: "", maxPlayers:0    }, 
    { title: 'Card 2', description: 'Description 2', image: 'assets/mapTest.png', gameMode: "CTF", size: "m", gameModeImage: "", maxPlayers:0    },
    { title: 'Card 3', description: 'Description 3', image: 'assets/mapTest.png', gameMode: "classic", size: "l", gameModeImage: "", maxPlayers:0    },
    { title: 'Card 1', description: 'Description 1', image: 'assets/mapTest.png', gameMode: "CTF", size: "s", gameModeImage: "", maxPlayers:0    },
    { title: 'Card 2', description: 'Description 2', image: 'assets/mapTest.png', gameMode: "classic", size: "m", gameModeImage: "", maxPlayers:0     },
    { title: 'Card 3', description: 'Description 3', image: 'assets/mapTest.png', gameMode: "CTF", size: "l", gameModeImage: "", maxPlayers:0    }
];}
