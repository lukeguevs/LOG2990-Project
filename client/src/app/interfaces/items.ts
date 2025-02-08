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

export enum ItemId {
    Item1 = 'item-1',
    Item2 = 'item-2',
    Item3 = 'item-3',
    Item4 = 'item-4',
    Item5 = 'item-5',
    Item6 = 'item-6',
    Item7 = 'item-7',
    ItemFlag = 'item-flag',
    ItemStartingPointBlue = 'item-StartingPoint-blue',
    ItemStartingPointRed = 'item-StartingPoint-red',
    ItemStartingPointGreen = 'item-StartingPoint-green',
    ItemStartingPointLightBlue = 'item-StartingPoint-lightBlue',
    ItemStartingPointYellow = 'item-StartingPoint-yellow',
    ItemStartingPointPurple = 'item-StartingPoint-purple',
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
    [ItemId.ItemStartingPointBlue]: `${startingImagePath}blue.png`,
    [ItemId.ItemStartingPointRed]: `${startingImagePath}red.png`,
    [ItemId.ItemStartingPointGreen]: `${startingImagePath}green.png`,
    [ItemId.ItemStartingPointLightBlue]: `${startingImagePath}lightBlue.png`,
    [ItemId.ItemStartingPointYellow]: `${startingImagePath}yellow.png`,
    [ItemId.ItemStartingPointPurple]: `${startingImagePath}purple.png`,
};

export const groupedItems: GroupedItem[] = [
    {
        sections: [
            {
                label: 'Attributs',
                items: [
                    [
                        { id: ItemId.Item1, image: itemImageMap[ItemId.Item1], tooltip: 'Item 1' },
                        { id: ItemId.Item2, image: itemImageMap[ItemId.Item2], tooltip: 'Item 2' },
                    ],
                ],
            },
            {
                label: 'Conditionnel',
                items: [
                    [
                        { id: ItemId.Item3, image: itemImageMap[ItemId.Item3], tooltip: 'Item 3' },
                        { id: ItemId.Item4, image: itemImageMap[ItemId.Item4], tooltip: 'Item 4' },
                    ],
                ],
            },
            {
                label: 'Fonctionnement',
                items: [
                    [
                        { id: ItemId.Item5, image: itemImageMap[ItemId.Item5], tooltip: 'Item 5' },
                        { id: ItemId.Item6, image: itemImageMap[ItemId.Item6], tooltip: 'Item 6' },
                    ],
                ],
            },
            {
                label: 'Item Aléatoire',
                items: [[{ id: ItemId.Item7, image: itemImageMap[ItemId.Item7], tooltip: 'Item Aléatoire' }]],
            },
            {
                label: 'Drapeau',
                items: [[{ id: ItemId.ItemFlag, image: itemImageMap[ItemId.ItemFlag], tooltip: 'Drapeau' }]],
            },
            {
                label: 'Positions de Départ',
                items: [
                    [
                        { id: ItemId.ItemStartingPointBlue, image: itemImageMap[ItemId.ItemStartingPointBlue], tooltip: 'Départ Joueur 1' },
                        { id: ItemId.ItemStartingPointRed, image: itemImageMap[ItemId.ItemStartingPointRed], tooltip: 'Départ Joueur 2' },
                    ],
                    [
                        { id: ItemId.ItemStartingPointGreen, image: itemImageMap[ItemId.ItemStartingPointGreen], tooltip: 'Départ Joueur 3' },
                        { id: ItemId.ItemStartingPointLightBlue, image: itemImageMap[ItemId.ItemStartingPointLightBlue], tooltip: 'Départ Joueur 4' },
                    ],
                    [
                        { id: ItemId.ItemStartingPointYellow, image: itemImageMap[ItemId.ItemStartingPointYellow], tooltip: 'Départ Joueur 5' },
                        { id: ItemId.ItemStartingPointPurple, image: itemImageMap[ItemId.ItemStartingPointPurple], tooltip: 'Départ Joueur 6' },
                    ],
                ],
            },
        ],
    },
];
