import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
// eslint-disable-next-line no-restricted-imports
import { Grid } from '@common/interfaces';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class EditorService {
    private readonly apiUrl = environment.serverUrl + '/game/';

    constructor(private http: HttpClient) {}

    validateAndAddMap(gameData: Partial<Grid>): Observable<string[]> {
        return this.http.post<string[]>(`${this.apiUrl}`, gameData);
    }

    updateGame(gameData: Partial<Grid>): Observable<string[]> {
        return this.http.patch<string[]>(`${this.apiUrl}${gameData._id}`, gameData);
    }
}
