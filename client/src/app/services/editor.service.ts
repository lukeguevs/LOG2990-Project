import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
// eslint-disable-next-line no-restricted-imports
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class EditorService {
    private readonly apiUrl = environment.serverUrl + '/editor/';

    constructor(private http: HttpClient) {}

    // Fetch a map by ID
    getMap(id: string): Observable<unknown> {
        return this.http.get(`${this.apiUrl}${id}`);
    }

    // Update a map by ID
    updateMap(id: string, data: Partial<{ name: string; mode: string; grid: string[][] }>): Observable<unknown> {
        return this.http.put(`${this.apiUrl}${id}`, data);
    }

    // Delete a map by ID
    deleteMap(id: string): Observable<unknown> {
        return this.http.delete(`${this.apiUrl}${id}`);
    }

    // Add a new map
    addMap(data: { name: string; mode: string; grid: string[][] }): Observable<unknown> {
        return this.http.post(this.apiUrl, data);
    }
}
