import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Grid } from '@app/interfaces/gridTile';
import { EditorService } from '@app/services/editor.service';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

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

    removeExtraSpaces(input: string): string {
        return input.replace(/\s{2,}/g, ' ').trim();
    }

    async onSubmit() {
        if (this.gameObject.name !== undefined && this.gameObject.description !== undefined) {
            try {
                this.gameObject.name = this.removeExtraSpaces(this.gameObject.name as string);
                this.gameObject.description = this.removeExtraSpaces(this.gameObject.description as string);
                if (
                    !(this.gameObject.name && /\S/.test(this.gameObject.name)) ||
                    !(this.gameObject.description && /\S/.test(this.gameObject.description))
                ) {
                    alert('Le nom et la description doivent contenir des caractères visibles');
                    return;
                }
                if (this.gameObject._id) {
                    await firstValueFrom(this.editorService.updateGame(this.gameObject));
                } else {
                    await firstValueFrom(this.editorService.validateAndAddMap(this.gameObject));
                }
                await this.router.navigate(['/admin']);
                sessionStorage.clear();
            } catch (error) {
                if (error instanceof HttpErrorResponse) {
                    if (error.error instanceof Array) {
                        const errors: string[] = [];
                        error.error.forEach((message) => errors.push(message + '\n'));
                        alert(errors);
                    } else {
                        alert(`Error: ${error.status} ${error.statusText}`);
                    }
                    window.location.reload();
                }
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
