import { Component, HostListener, OnInit } from '@angular/core';
import { DragDropService } from '@app/services/drag-drop.service';
import { MatTooltip } from '@angular/material/tooltip';
import { Grid } from '@app/interfaces/gridTile';
import { GameSizes, ItemCounts } from '@common/constants';

const startingImagePath = './assets/circles/';

interface Item {
    id: string;
    image: string;
    tooltip: string;
}

interface Section {
    label: string;
    items: Item[][];
}

interface GroupedItem {
    sections: Section[];
}

@Component({
    selector: 'app-item-bar',
    standalone: true,
    templateUrl: './item-bar.component.html',
    styleUrls: ['./item-bar.component.scss'],
    imports: [MatTooltip],
})
export class ItemBarComponent implements OnInit {
    mapSize: number;
    mode: string;

    groupedItems: GroupedItem[] = [
        {
            sections: [
                {
                    label: 'Attributs',
                    items: [
                        [
                            { id: 'item-1', image: `${startingImagePath}randomIcon.png`, tooltip: 'Item Aléatoire' },
                            { id: 'item-2', image: `${startingImagePath}randomIcon.png`, tooltip: 'Item Aléatoire' },
                        ],
                    ],
                },
                {
                    label: 'Conditionnel',
                    items: [
                        [
                            { id: 'item-3', image: `${startingImagePath}randomIcon.png`, tooltip: 'Item Aléatoire' },
                            { id: 'item-4', image: `${startingImagePath}randomIcon.png`, tooltip: 'Item Aléatoire' },
                        ],
                    ],
                },
                {
                    label: 'Fonctionnement',
                    items: [
                        [
                            { id: 'item-5', image: `${startingImagePath}randomIcon.png`, tooltip: 'Item Aléatoire' },
                            { id: 'item-6', image: `${startingImagePath}randomIcon.png`, tooltip: 'Item Aléatoire' },
                        ],
                    ],
                },
                {
                    label: 'Item Aléatoire',
                    items: [[{ id: 'item-7', image: `${startingImagePath}randomIcon.png`, tooltip: 'Item Aléatoire' }]],
                },
                {
                    label: 'Drapeau',
                    items: [[{ id: 'item-flag', image: `${startingImagePath}flag.png`, tooltip: 'Drapeau' }]],
                },
                {
                    label: 'Positions de Départ',
                    items: [
                        [
                            { id: 'item-StartingPoint-blue', image: `${startingImagePath}blue.png`, tooltip: 'Point de Départ Joueur' },
                            { id: 'item-StartingPoint-red', image: `${startingImagePath}red.png`, tooltip: 'Point de Départ Joueur' },
                        ],
                        [
                            { id: 'item-StartingPoint-green', image: `${startingImagePath}green.png`, tooltip: 'Point de Départ Joueur' },
                            { id: 'item-StartingPoint-lightBlue', image: `${startingImagePath}lightBlue.png`, tooltip: 'Point de Départ Joueur' },
                        ],
                        [
                            { id: 'item-StartingPoint-yellow', image: `${startingImagePath}yellow.png`, tooltip: 'Point de Départ Joueur' },
                            { id: 'item-StartingPoint-purple', image: `${startingImagePath}purple.png`, tooltip: 'Point de Départ Joueur' },
                        ],
                    ],
                },
            ],
        },
    ];

    constructor(private dragDropService: DragDropService) {
        this.dragDropService.observeItemCounter().subscribe((itemCount) => {
            if (itemCount === 0) {
                this.updateItemStyles(itemCount === 0);
            } else if (itemCount > 0) {
                this.updateItemStyles(itemCount === 0);
            }
        });
    }

    @HostListener('document:dragend', ['$event'])
    onDragEnd(event: DragEvent) {
        this.dragDropService.onDragEnd(event);
    }

    ngOnInit() {
        const game = sessionStorage.getItem('gameToEdit');
        if (game && game !== 'undefined') {
            const gameObject = JSON.parse(game) as Grid;
            this.mapSize = +gameObject.gridSize;
            this.mode = gameObject.gameMode;
        }
    }

    onDragStart(event: DragEvent, item: string, itemDescription: string): void {
        this.dragDropService.onDragStart(event, item, itemDescription);
    }

    getItemLeft() {
        const itemCount: number = this.dragDropService.observeItemCounter().value;
        return `Items restants à placer : ${itemCount}`;
    }

    onDrop(event: DragEvent) {
        this.dragDropService.setIsDragging(false);
        const target = event.target as HTMLElement;
        const id = event.dataTransfer?.getData('text')?.split(',')[0];
        if (target) {
            target.style.opacity = '1';
            target.draggable = true;
            target.style.cursor = 'grab';
        }
        if (id && id.includes('tile-')) {
            const item = document.getElementById(id);
            item?.parentElement?.removeChild(item);
        }
    }

    allowDrop(event: DragEvent) {
        event.preventDefault();
    }

    filterItemsByMapSize(items: Item[][]): Item[][] {
        let itemCount: number;
        if (items[0][0].id.includes('StartingPoint-')) {
            switch (this.mapSize) {
                case GameSizes.SMALL:
                    itemCount = ItemCounts.SMALL_ITEM;
                    break;
                case GameSizes.MED:
                    itemCount = ItemCounts.MED_ITEM;
                    break;
                case GameSizes.BIG:
                    itemCount = ItemCounts.BIG_ITEM;
                    break;
                default:
                    itemCount = ItemCounts.SMALL_ITEM;
            }
        } else {
            return items;
        }
        return items.slice(0, Math.ceil(itemCount / 2)).map((row) => row.slice(0, 2));
    }

    filterSectionsByMode(sections: Section[]): Section[] {
        if (this.mode === 'Classic') {
            return sections.filter((section) => section.label !== 'Drapeau');
        }
        return sections;
    }

    private updateItemStyles(makeUndraggable: boolean): void {
        this.groupedItems[0].sections.forEach((section) => {
            section.items.forEach((row) => {
                row.forEach((item) => {
                    if (/\d/.test(item.id)) {
                        const element = document.getElementById(item.id);
                        if (element) {
                            if (makeUndraggable) {
                                element.setAttribute('draggable', 'false');
                                element.style.cursor = 'default';
                            } else if (!(element.style.opacity === '0.25')) {
                                element.setAttribute('draggable', 'true');
                                element.style.cursor = 'grab';
                            }
                        }
                    }
                });
            });
        });
    }
}
