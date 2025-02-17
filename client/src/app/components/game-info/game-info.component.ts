import { NgOptimizedImage, NgStyle } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Grid } from '@common/interfaces';
import { GameService } from '@app/services/game-service';

@Component({
    selector: 'app-game-info',
    standalone: true,
    templateUrl: './game-info.component.html',
    styleUrls: ['./game-info.component.scss'],
    imports: [NgStyle, NgOptimizedImage],
})
export class GameInfoComponent implements OnInit {
    // @Input() gameInfo: Grid;
    // @Input() playerInfo: any; //à changer pour la vraie classe de joueur;
    private _grid: Grid = {
        _id :'',
        gameMode :'',
        board: [],
        isHidden: false,
        name: '',
        description: '',
        gridSize: '10',
        imagePayload: '',
        lastModified: '',
    };

    constructor( private gameService : GameService
    ) {}

    getService() {
        return this.gameService;
    }

    get grid() {
        return this._grid;
    }

    get board() {
        return this._grid.board;
    }

    ngOnInit() {
    }
}
