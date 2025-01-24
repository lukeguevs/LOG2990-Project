import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
// eslint-disable-next-line no-restricted-imports
import { Game } from '@app/classes/game-type';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class AdminService {
    private readonly apiUrl = environment.serverUrl + '/game/';

    constructor(private http: HttpClient) {}

    getAllGames(): Observable<Game[]> {
        return this.http.get<Game[]>(this.apiUrl);
    }

    getGameById(id: string): Observable<Game> {
        return this.http.get<Game>(`${this.apiUrl}${id}`);
    }

    updateGameVisibility(id: string, isHidden: boolean): Observable<void> {
        return this.http.patch<void>(`${this.apiUrl}${id}/isHidden`, { isHidden });
    }

    deleteGame(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}${id}`);
    }
}
