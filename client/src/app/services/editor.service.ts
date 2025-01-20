import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class EditorService {
    private readonly apiUrl = 'http://localhost:3000/editor';

    constructor(private http: HttpClient) {}

    geMap(id: string): Observable<unknown> {
        return this.http.get(`${this.apiUrl}/${id}`);
    }

    updateMap(id: string, data: { title?: string; content?: string }): Observable<unknown> {
        return this.http.put(`${this.apiUrl}/${id}`, data);
    }

    deleteMap(id: string): Observable<unknown> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
}
