import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
// eslint-disable-next-line no-restricted-imports
import { environment } from '../../environments/environment';
import { Grid } from '@app/interfaces/gridTile';

@Injectable({
    providedIn: 'root',
})
export class EditorService {
    private readonly apiUrl = environment.serverUrl + '/game/';

    constructor(private http: HttpClient) {}

    validateAndAddMap(gameData: Partial<Grid>): Observable<string[]> {
        return this.http.post<string[]>(`${this.apiUrl}validate`, gameData);
    }

    // a changer pour max
    updateGame(gameData: Partial<Grid>): Observable<string[]> {
        return this.http.patch<string[]>(`${this.apiUrl}id`, gameData);
    }
}
