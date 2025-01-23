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

    addMap(data: { mode: string; grid: string[][] }): Observable<unknown> {
        return this.http.post(this.apiUrl, data);
    }
}
