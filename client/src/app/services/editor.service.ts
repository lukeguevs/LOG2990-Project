import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
// eslint-disable-next-line no-restricted-imports
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class EditorService {
    private readonly apiUrl = environment.serverUrl + '/api/game/';

    constructor(private http: HttpClient) {}

    validateAndAddMap(gameData: unknown): Observable<string[]> {
        return this.http.post<string[]>(`${this.apiUrl}validate`, gameData);
    }

    // a changer pour max
    updateGame(id: string, gameData: unknown): Observable<string[]> {
        return this.http.post<string[]>(`${this.apiUrl}validate`, gameData);
    }
}
