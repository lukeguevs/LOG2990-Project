import { Component } from '@angular/core';
import { HeaderComponent } from '@app/components/header/header.component';

@Component({
    selector: 'app-game-page',
    templateUrl: './editor-page.component.html',
    styleUrls: ['./editor-page.component.scss'],
    imports: [HeaderComponent],
    standalone: true,
})
export class EditorPageComponent {}
