import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Grid } from '@common/interfaces';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class GameService {
    private readonly apiUrl = environment.serverUrl + '/game/'

    constructor(private http: HttpClient) {}

    getGridbyId(id : string): Observable<Grid> {
        return this.http.get<Grid>(this.apiUrl);
    }

}