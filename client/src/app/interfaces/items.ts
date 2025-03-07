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

const startingImagePath = './assets/items/';

export enum ItemId {
    Item1 = 'item-1',
    Item2 = 'item-2',
    Item3 = 'item-3',
    Item4 = 'item-4',
    Item5 = 'item-5',
    Item6 = 'item-6',
    Item7 = 'item-7',
    ItemFlag = 'item-flag',
    ItemStartingPointRed = 'item-StartingPoint-red',
}

export const itemImageMap: Record<ItemId, string> = {
    [ItemId.Item1]: `${startingImagePath}1.png`,
    [ItemId.Item2]: `${startingImagePath}2.png`,
    [ItemId.Item3]: `${startingImagePath}3.png`,
    [ItemId.Item4]: `${startingImagePath}4.png`,
    [ItemId.Item5]: `${startingImagePath}5.png`,
    [ItemId.Item6]: `${startingImagePath}6.png`,
    [ItemId.Item7]: `${startingImagePath}7.png`,
    [ItemId.ItemFlag]: `${startingImagePath}flag.png`,
    [ItemId.ItemStartingPointRed]: `${startingImagePath}red.png`,
};

export enum ItemCategory {
    ATTRIBUTES = 'Attributs',
    CONDITIONAL = 'Conditionnel',
    FUNCTIONING = 'Fonctionnement',
    RANDOM = 'Item Aléatoire',
    FLAG = 'Drapeau',
    STARTING = 'Positions de Départ',
}

export const groupedItems: GroupedItem[] = [
    {
        sections: [
            {
                label: ItemCategory.ATTRIBUTES,
                items: [
                    [
                        { id: ItemId.Item1, image: itemImageMap[ItemId.Item1], tooltip: 'Item 1' },
                        { id: ItemId.Item2, image: itemImageMap[ItemId.Item2], tooltip: 'Item 2' },
                    ],
                ],
            },
            {
                label: ItemCategory.CONDITIONAL,
                items: [
                    [
                        { id: ItemId.Item3, image: itemImageMap[ItemId.Item3], tooltip: 'Item 3' },
                        { id: ItemId.Item4, image: itemImageMap[ItemId.Item4], tooltip: 'Item 4' },
                    ],
                ],
            },
            {
                label: ItemCategory.FUNCTIONING,
                items: [
                    [
                        { id: ItemId.Item5, image: itemImageMap[ItemId.Item5], tooltip: 'Item 5' },
                        { id: ItemId.Item6, image: itemImageMap[ItemId.Item6], tooltip: 'Item 6' },
                    ],
                ],
            },
            {
                label: ItemCategory.RANDOM,
                items: [[{ id: ItemId.Item7, image: itemImageMap[ItemId.Item7], tooltip: 'Item Aléatoire' }]],
            },
            {
                label: ItemCategory.FLAG,
                items: [[{ id: ItemId.ItemFlag, image: itemImageMap[ItemId.ItemFlag], tooltip: 'Drapeau' }]],
            },
            {
                label: ItemCategory.STARTING,
                items: [[{ id: ItemId.ItemStartingPointRed, image: itemImageMap[ItemId.ItemStartingPointRed], tooltip: 'Départ Joueur' }]],
            },
        ],
    },
];
