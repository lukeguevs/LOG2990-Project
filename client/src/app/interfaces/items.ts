export interface Item {
    id: string;
    image: string;
    tooltip: string;
}

export interface Section {
    label: string;
    items: Item[][];
}

export interface GroupedItem {
    sections: Section[];
}

const startingImagePath = './assets/circles/';

export const groupedItems: GroupedItem[] = [
    {
        sections: [
            {
                label: 'Attributs',
                items: [
                    [
                        { id: 'item-1', image: `${startingImagePath}1.png`, tooltip: 'Item 1' },
                        { id: 'item-2', image: `${startingImagePath}2.png`, tooltip: 'Item 2' },
                    ],
                ],
            },
            {
                label: 'Conditionnel',
                items: [
                    [
                        { id: 'item-3', image: `${startingImagePath}3.png`, tooltip: 'Item 3' },
                        { id: 'item-4', image: `${startingImagePath}4.png`, tooltip: 'Item 4' },
                    ],
                ],
            },
            {
                label: 'Fonctionnement',
                items: [
                    [
                        { id: 'item-5', image: `${startingImagePath}5.png`, tooltip: 'Item 5' },
                        { id: 'item-6', image: `${startingImagePath}6.png`, tooltip: 'Item 6' },
                    ],
                ],
            },
            {
                label: 'Item Aléatoire',
                items: [[{ id: 'item-7', image: `${startingImagePath}7.png`, tooltip: 'Item Aléatoire' }]],
            },
            {
                label: 'Drapeau',
                items: [[{ id: 'item-flag', image: `${startingImagePath}flag.png`, tooltip: 'Drapeau' }]],
            },
            {
                label: 'Positions de Départ',
                items: [
                    [
                        { id: 'item-StartingPoint-blue', image: `${startingImagePath}blue.png`, tooltip: 'Départ Joueur 1' },
                        { id: 'item-StartingPoint-red', image: `${startingImagePath}red.png`, tooltip: 'Départ Joueur 2' },
                    ],
                    [
                        { id: 'item-StartingPoint-green', image: `${startingImagePath}green.png`, tooltip: 'Départ Joueur 3' },
                        { id: 'item-StartingPoint-lightBlue', image: `${startingImagePath}lightBlue.png`, tooltip: 'Départ Joueur 4' },
                    ],
                    [
                        { id: 'item-StartingPoint-yellow', image: `${startingImagePath}yellow.png`, tooltip: 'Départ Joueur 5' },
                        { id: 'item-StartingPoint-purple', image: `${startingImagePath}purple.png`, tooltip: 'Départ Joueur 6' },
                    ],
                ],
            },
        ],
    },
];
