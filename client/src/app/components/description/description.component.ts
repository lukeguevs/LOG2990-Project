import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorService } from '@app/services/editor.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
    selector: 'app-description',
    imports: [FormsModule],
    templateUrl: './description.component.html',
    standalone: true,
    styleUrl: './description.component.scss',
})
export class DescriptionComponent {
    name: string = '';
    description: string = '';
    id: string = '';

    constructor(
        private editorService: EditorService,
        private route: ActivatedRoute,
        private router: Router,
    ) {}
    async onSubmit() {
        this.route.paramMap.subscribe((params) => {
            const id = params.get('id');
            if (id) {
                this.id = id;
            }
        });
        this.editorService.updateMap(this.id, { name: this.name, description: this.description }).subscribe({
            next: () => {
                this.router.navigate(['/']);
            },
        });
    }
}
