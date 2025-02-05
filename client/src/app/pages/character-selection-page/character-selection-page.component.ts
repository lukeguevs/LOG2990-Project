import { Component } from '@angular/core';
import { PlayerNameSelectionComponent } from '@app/components/player-name-selection/player-name-selection.component';
import { RouterLink } from '@angular/router';
import { Avatar } from '@common/constants';

@Component({
    selector: 'app-character-selection-page',
    imports: [PlayerNameSelectionComponent, RouterLink],
    standalone: true,
    templateUrl: './character-selection-page.component.html',
    styleUrl: './character-selection-page.component.scss',
})
export class CharacterSelectionPageComponent {
    avatars: Avatar[] = [
        {
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Cubic',
            icon: 'assets/Avatar_Icon/Cubic_Icon.png',
            animation: 'assets/Avatar_GIF/Cubic.gif',
            image: 'assets/Avatar_PNG/Cubic.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        },{
            name: 'Archer',
            icon: 'assets/Avatar_Icon/Archer_Icon.png',
            animation: 'assets/Avatar_GIF/Archer.gif',
            image: 'assets/Avatar_PNG/Archer.png',
        }
    ];
}
