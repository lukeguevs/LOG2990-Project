import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Grid } from '@app/interfaces/gridTile';
import { EditorService } from '@app/services/editor.service';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-description',
    imports: [FormsModule],
    templateUrl: './description.component.html',
    standalone: true,
    styleUrl: './description.component.scss',
})
export class DescriptionComponent implements OnInit {
    gameObject: Grid;

    constructor(
        private router: Router,
        private editorService: EditorService,
    ) {}

    ngOnInit() {
        const game = sessionStorage.getItem('gameToEdit');
        if (game && game !== 'undefined') {
            this.gameObject = JSON.parse(game) as Grid;
        }
    }

    reset(event: Event): void {
        if (event) {
            const input = event.target as HTMLElement;
            input.style.color = 'black';
            input.style.border = '5pt solid black';
        }
    }

    async onSubmit() {
        let response: string[];
        if (this.gameObject.name !== undefined && this.gameObject.description !== undefined) {
            try {
                if (this.gameObject._id) {
                    await firstValueFrom(this.editorService.updateGame(this.gameObject));
                } else {
                    response = await firstValueFrom(this.editorService.validateAndAddMap(this.gameObject));
                    for (const res of response) {
                        alert(res);
                    }
                    if (response[0]) {
                        window.location.reload();
                        return;
                    }
                }
                await this.router.navigate(['/admin']);
                sessionStorage.clear();
            } catch (error) {
                alert('Erreur avec la demander, réssayer ultérieurement');
            }
        } else {
            if (!this.gameObject.description) {
                const description = document.getElementById('description');
                if (description) {
                    description.style.color = 'red';
                    description.style.border = '5pt solid red';
                }
            }
            if (!this.gameObject.name) {
                const name = document.getElementById('name');
                if (name) {
                    name.style.color = 'red';
                    name.style.border = '5pt solid red';
                }
            }
        }
    }
}
