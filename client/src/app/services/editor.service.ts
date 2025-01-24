import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
// eslint-disable-next-line no-restricted-imports
import { environment } from '../../environments/environment';
import { GridTile } from '@app/interfaces/gridTile';

@Injectable({
    providedIn: 'root',
})
export class EditorService {
    private readonly apiUrl = environment.serverUrl + '/api/game/';

    constructor(private http: HttpClient) {}

    validateAndAddMap(gameData: {
        name: string;
        description: string;
        grid: GridTile[][];
        gridSize: number;
        mode: string;
        imagePayload: string;
    }): Observable<string[]> {
        return this.http.post<string[]>(`${this.apiUrl}validate`, gameData);
    }

    // a changer pour max
    updateGame(gameData: { id: string; name: string; description: string; grid: GridTile[][]; imagePayload: string }): Observable<string[]> {
        return this.http.patch<string[]>(`${this.apiUrl}update`, gameData);
    }
}
