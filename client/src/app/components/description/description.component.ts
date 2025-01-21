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

    constructor(private router: Router) {}

    async onSubmit() {
        const grid = sessionStorage.getItem('grid');
        if (grid) {
            const parsedGrid: string[][] = JSON.parse(grid);

            this.grid = parsedGrid.map((row) =>
                row.map((gridIndex) => {
                    const [tileName, itemName] = gridIndex.split(',');
                    return {
                        tile: { name: tileName },
                        item: { name: itemName },
                    } as GridTile;
                }),
            );

            sessionStorage.clear();
            await this.router.navigate(['/']);
        }
    }
}
