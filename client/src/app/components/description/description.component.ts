import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
// import { EditorService } from '@app/services/editor.service';
import { Router } from '@angular/router';

interface GridTile {
    tile: { name: string };
    item: { name: string };
}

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
    grid: GridTile[][] = [];
    image: string = '';

    constructor(private router: Router) {}

    reset(event: Event): void {
        if (event) {
            const input = event.target as HTMLElement;
            input.style.color = 'black';
            input.style.border = '5pt solid black';
        }
    }

    async onSubmit() {
        if (this.name && this.description) {
            const grid = sessionStorage.getItem('grid');
            if (grid) {
                this.grid = JSON.parse(grid) as GridTile[][];

                sessionStorage.clear();
                await this.router.navigate(['/admin']);
            }
        } else {
            if (!this.description) {
                const description = document.getElementById('description');
                if (description) {
                    description.style.color = 'red';
                    description.style.border = '5pt solid red';
                }
            }
            if (!this.name) {
                const name = document.getElementById('name');
                if (name) {
                    name.style.color = 'red';
                    name.style.border = '5pt solid red';
                }
            }
        }
    }
}
