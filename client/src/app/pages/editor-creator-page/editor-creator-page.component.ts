import { Component, OnInit } from '@angular/core';
import { MapSettingsComponent } from '@app/components/map-settings/map-settings.component';
import { EditorService } from '@app/services/editor.service';

@Component({
    selector: 'app-editor-creation-page',
    templateUrl: './editor-creator-page.component.html',
    styleUrls: ['./editor-creator-page.component.scss'],
    imports: [MapSettingsComponent],
    standalone: true,
})
export class EditorCreatorPageComponent implements OnInit {
    constructor(private editorService: EditorService) {}
    ngOnInit() {
        this.editorService;
    }
}
