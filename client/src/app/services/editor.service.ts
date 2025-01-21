import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
// eslint-disable-next-line no-restricted-imports
import { environment } from '../../environments/environment';
import { firstValueFrom } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class EditorService {
    private readonly apiUrl = environment.serverUrl + '/editor/';

    constructor(private http: HttpClient) {}

    async getMap(id: string): Promise<unknown> {
        return firstValueFrom(this.http.get(`${this.apiUrl}${id}`));
    }

    updateMap(id: string, data: Partial<{ name: string; description: string; grid: string[][] }>): Observable<unknown> {
        return this.http.put(`${this.apiUrl}${id}`, data);
    }

    deleteMap(id: string): Observable<unknown> {
        return this.http.delete(`${this.apiUrl}${id}`);
    }

    addMap(data: { mode: string; grid: string[][] }): Observable<unknown> {
        return this.http.post(this.apiUrl, data);
    }
}
