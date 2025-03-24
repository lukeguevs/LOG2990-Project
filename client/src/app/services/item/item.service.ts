import { Injectable } from '@angular/core';
import { GROUPED_ITEMS } from '@common/constants';
import { GameModes, GameSizes, ItemCategory, ItemCounts, ItemId, ItemTypes } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { Grid, Item, ItemUpdate, Section } from '@common/interfaces';
import { createItem } from '@common/shared-utils';
import { Position } from '@common/types';
import { PlayerService } from '../player/player.service';
import { SocketService } from '../socket/socket.service';
@Injectable({
    providedIn: 'root',
})
export class ItemService {
    private _mode: string;
    private _mapSize: number;

    constructor(
        private playerService:PlayerService,
        private socketService: SocketService
    ){}

    get mapSize(): number {
        return this._mapSize;
    }
    get mode(): string {
        return this._mode;
    }
    set mapSize(size: number) {
        this._mapSize = size;
    }
    set mode(mode: string) {
        this._mode = mode;
    }


    pickUpItem(position:Position, grid:Grid): void {
        const tile = grid.board[position.x][position.y];
        if (tile.item && this.playerService.canAddToInventory()) {
            const itemId = tile.item.name as ItemId;
            const item  = createItem(itemId, 'test');
            this.playerService.addItemToInventory(item); 
            this.itemPickedUp(itemId, {x:position.x,y:position.y});
            tile.item.name = ''; 
        }
    }

    itemPickedUp(itemId:ItemId, itemPosition:Position ) {
        this.socketService.sendMessage<ItemUpdate>(ActiveGameEvents.ItemPickedUp, { roomId: this.playerService.roomId, playerId: this.playerService.player.id, itemId: itemId, itemPosition:itemPosition });
    }

    onItemUpdate(grid:Grid){
        this.socketService.on<ItemUpdate>(ActiveGameEvents.ItemUpdate,(data)=>{
            const itemPosition = data.itemPosition
            const playerId = data.playerId;
            if(this.playerService.player.id != playerId ){
                grid.board[itemPosition.x][itemPosition.y].item.name = '';
            }
        })
    }

    filterItemsByMapSize(items: Item[][]): Item[][] {
        let itemCount: number;
        if (items[0][0].id.includes(ItemTypes.STARTING_POINT)) {
            switch (this._mapSize) {
                case GameSizes.SMALL:
                    itemCount = ItemCounts.SMALL_ITEM;
                    break;
                case GameSizes.MEDIUM:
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
        if (this._mode === GameModes.CLASSIC) {
            return sections.filter((section) => section.label !== ItemCategory.FLAG);
        }
        return sections;
    }
    getItemId(id: string) {
        if (id.includes(ItemId.ITEM_7)) {
            return ItemId.ITEM_7;
        } else if (id.includes(ItemId.ITEM_STARTING_POINT_RED)) {
            return ItemId.ITEM_STARTING_POINT_RED;
        }
        return id;
    }
    updateItemStyles(makeUndraggable: boolean): void {
        GROUPED_ITEMS[0].sections.forEach((section) => {
            section.items.forEach((row) => {
                row.forEach((item) => {
                    if (/\d/.test(item.id)) {
                        const element = document.getElementById(item.id);
                        if (element) {
                            if (makeUndraggable) {
                                if (!(element.style.opacity === '0.4')) {
                                    element.style.opacity = '0.39';
                                    element.setAttribute('draggable', 'false');
                                    element.style.cursor = 'default';
                                }
                            } else if (!(element.style.opacity === '0.4')) {
                                element.style.opacity = '1';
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
