// player-panel.component.ts
import { Component } from '@angular/core';

interface Player {
    name: string;
    avatar: string;
    currentHP: number;
    maxHP: number;
    speed: number;
    attack: number;
    attackBonusDie: 'D4' | 'D6';
    defense: number;
    defenseBonusDie: 'D4' | 'D6';
    movementPoints: number;
    actionsRemaining: number;
}

@Component({
    selector: 'app-player-panel',
    standalone: true,
    templateUrl: './player-panel.component.html',
    styleUrls: ['./player-panel.component.css'],
})
export class PlayerPanelComponent {
    player: Player = {
        name: 'Arthur',
        avatar: 'assets/avatar.png',
        currentHP: 80,
        maxHP: 100,
        speed: 10,
        attack: 15,
        attackBonusDie: 'D6',
        defense: 12,
        defenseBonusDie: 'D4',
        movementPoints: 3,
        actionsRemaining: 2,
    };
}
