import { NgOptimizedImage, NgStyle } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { PlayerService } from '@app/services/player.service';
import { TILE_IMAGES } from '@common/constants';
import { Grid } from '@common/interfaces';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AVATARS } from '@common/avatar';
import { Player } from '@common/interfaces';

@Component({
    selector: 'app-active-grid',
    standalone: true,
    templateUrl: './active-grid.component.html',
    styleUrls: ['./active-grid.component.scss'],
    imports: [NgStyle, NgOptimizedImage],
})
export class ActiveGridComponent implements OnInit {
    @Output() gridInitialized = new EventEmitter<Grid>();
    @Output() visibilityChange = new EventEmitter<boolean>();
    @Output() tileClick = new EventEmitter<{ x: number; y: number }>();

    private _grid: Grid = {
        _id: '',
        gameMode: '',
        board: [],
        isHidden: false,
        name: '',
        description: '',
        gridSize: 10,
        imagePayload: '',
        lastModified: '',
    };
    private readonly apiUrl = environment.serverUrl + '/game/start';
    constructor(
        private playerService: PlayerService,
        private http: HttpClient,
    ) {}

    get board() {
        return this._grid.board;
    }

    uploadGame(roomId: string): Observable<Grid> {
        return this.http.post<Grid>(this.apiUrl, { roomId });
    }
    
    ngOnInit() {
        const roomId = this.playerService.roomId;
    
        this.uploadGame(roomId).subscribe({
            next: (mapData) => {
                console.log('Game started, map received:', mapData);
                this._grid = mapData;
                console.log('test:', this._grid);
                console.log('grideSize:', mapData.gridSize);
            },
            error: (error) => {
                console.error('Error:', error);
            }
        });
    }
    

    getTileImage(rowIndex: number, colIndex: number) {
        return TILE_IMAGES.get(this._grid.board[rowIndex][colIndex].tile) as string;
    }

    getPlayerImage(rowIndex: number, colIndex: number) {
        return AVATARS[0];
    }

    getTileSize() {
        return `calc(90vmin / ${this._grid.gridSize})`;
    }

    getSize() {
        return this._grid.gridSize.toString();
    }
}
