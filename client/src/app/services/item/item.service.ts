import { EventEmitter, Injectable, OnDestroy } from '@angular/core';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { ADJACENT_POSITIONS, EXTENDED_DIRECTIONS, GROUPED_ITEMS, ITEM_VALID_TERRAINS } from '@common/constants';
import { CombatResults, GameModes, GameSizes, ItemCategory, ItemCounts, ItemId, ItemTypes } from '@common/enums';
import { ActiveGameEvents, CTFEvents } from '@common/gateway-events';
import { BoardCell, CombatUpdate, GameDisconnect, Grid, Item, ItemsDropped, ItemUpdate, Player, Section } from '@common/interfaces';
import { createItem } from '@common/shared-utils';
import { Position } from '@common/types';

@Injectable({
    providedIn: 'root',
})
export class ItemService implements OnDestroy {
    private _mode: string;
    private _mapSize: number;
    private _inventoryPopUp = new EventEmitter<void>();

    constructor(
        private playerService: PlayerService,
        private socketService: SocketService,
    ) {}

    get mapSize(): number {
        return this._mapSize;
    }
    get mode(): string {
        return this._mode;
    }
    get inventoryPopUp(): EventEmitter<void> {
        return this._inventoryPopUp;
    }
    set mapSize(size: number) {
        this._mapSize = size;
    }
    set mode(mode: string) {
        this._mode = mode;
    }

    setUpListeners(grid:Grid){
        this.onItemPickedUp(grid);
        this.onSwappedItem(grid);
        this.onCombatEnded(grid);
        this.onPlayerDisconnect(grid);
        this.placeItems(grid);
    }

    ngOnDestroy() {
        this.socketService.off(ActiveGameEvents.ItemUpdate);
        this.socketService.off(ActiveGameEvents.PlayerStoppedMoving);
        this.socketService.off(ActiveGameEvents.PlayerDisconnect);
        this.socketService.off(ActiveGameEvents.CombatUpdate);
    }

    pickUpItem(position: Position, grid: Grid): void {
        if (!position) return;
        const tile = grid.board[position.x][position.y];
        if (tile.item.name && !tile.item.name.includes(ItemTypes.STARTING_POINT)) {
            const itemId = tile.item.name as ItemId;
            const item = createItem(itemId, tile.item.description);
            if (!this.playerService.canAddToInventory()) {
                this._inventoryPopUp.emit();
            }
            this.playerService.addItemToInventory(item);
            tile.item.name = '';
            tile.item.description = '';
            if (itemId.includes(ItemTypes.FLAG)) {
                this.socketService.sendMessage(CTFEvents.FlagTaken, {
                    roomId: this.playerService.roomId,
                    flagHolderId: this.playerService.player.id,
                });
            }
        }
    }

    itemSwapped(item: Item, playerInventory: Item[]) {
        this.socketService.sendMessage<ItemUpdate>(ActiveGameEvents.ItemSwapped, {
            roomId: this.playerService.roomId,
            playerId: this.playerService.player.id,
            item,
            inventory: playerInventory
        });
        if (item.id.includes(ItemTypes.FLAG)) {
            this.socketService.sendMessage(CTFEvents.FlagDropped, { roomId: this.playerService.roomId });
        }
    }

    itemsDropped(playerId:string){
        this.socketService.sendMessage<ItemUpdate>(ActiveGameEvents.ItemsDropped, {
            roomId: this.playerService.roomId,
            playerId,
        });
    }

    onSwappedItem(grid: Grid): void {
        this.socketService.on<ItemUpdate>(ActiveGameEvents.ItemUpdate, (data) => {
            for (const row of grid.board) {
                for (const cell of row) {
                    if (cell.player && cell.player?.id === data.playerId) {
                        cell.item.name = data.item?.id as string;
                        cell.item.description = data.item?.tooltip as string;
                        return;
                    }
                }
            }
        });
    }

    onItemPickedUp(grid: Grid) {
        this.socketService.on<ItemUpdate>(ActiveGameEvents.PlayerStoppedMoving, (data) => {
            const itemPosition = data.itemPosition;
            if (itemPosition && !grid.board[itemPosition.x][itemPosition.y].item.name.includes(ItemTypes.STARTING_POINT)) {
                if (this.playerService.player.id === data.playerId) {
                    this.pickUpItem({ x: itemPosition.x, y: itemPosition.y }, grid);
                }
                grid.board[itemPosition.x][itemPosition.y].item.name = '';
            }
        });
    }

    onCombatEnded(grid: Grid) {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            if (data.message === CombatResults.ATTACK_DEFEATED) {
                const loser = data.gameState?.players[1] as Player;
                const loserPosition = loser.position as Position;
                console.log(loser.inventory);
                if (loser.inventory?.length !== 0) {
                    const availablePositions = this.findAvailableTerrainForItem(loserPosition, grid.board);
                    const inventory = loser.inventory as Item[];

                    const maxItemsToDrop = Math.min(availablePositions.length, inventory.length, 2);

                    for (let x = 0; x < maxItemsToDrop; x++) {
                        const position = availablePositions[x];
                        if (position && grid.board[position.x] && grid.board[position.x][position.y]) {
                            grid.board[position.x][position.y].item = {
                                name: inventory[x].id,
                                description: inventory[x].tooltip,
                            };
                            if (inventory[x].id.includes(ItemTypes.FLAG)) {
                                this.socketService.sendMessage(CTFEvents.FlagDropped, { roomId: this.playerService.roomId });
                            }
                        }
                    }
                }

                if (loser.id === this.playerService.player.id) {
                    this.socketService.sendMessage(CTFEvents.FlagDropped, { roomId: this.playerService.roomId });
                    this.playerService.updateInventory([]);
                    this.playerService.player.inventory = [];
                }
                this.itemsDropped(loser.id)

            }
        });
    }
    

    onPlayerDisconnect(grid:Grid){
        this.socketService.on<GameDisconnect>(ActiveGameEvents.PlayerDisconnect, (data) => {
            const disconnectedPlayerId = data.playerId; 
            if(this.playerService.player.isHost){
                const availablePositions = this.findAvailableTerrainForItem(data.itemInformation?.position as Position,grid.board);
                const inventory = data.itemInformation?.inventory as Item[];
                this.socketService.sendMessage<ItemsDropped>(ActiveGameEvents.ItemDroppedPlayerDisconnected, {
                        roomId: data.roomId,
                        inventory:inventory,
                        positions:availablePositions,
                    }
                );
                if (disconnectedPlayerId === this.playerService.player.id) {
                    this.socketService.sendMessage(CTFEvents.FlagDropped, { roomId: this.playerService.roomId });
                    this.playerService.updateInventory([]);
                    this.playerService.player.inventory = [];
                }
            }
        })
    }


    placeItems(grid:Grid){
        this.socketService.on<ItemsDropped>(ActiveGameEvents.ItemDroppedPlayerDisconnected, (data) => {
            const inventory = data.inventory;
            const maxItemsToDrop = Math.min(data.positions.length, inventory.length, 2);
            for (let x = 0; x < maxItemsToDrop; x++) {
                const position = data.positions[x];
                if (position && grid.board[position.x] && grid.board[position.x][position.y]) {
                    grid.board[position.x][position.y].item = {
                        name: inventory[x].id,
                        description: inventory[x].tooltip,
                    };
                    if (inventory[x].id.includes(ItemTypes.FLAG)) {
                        this.socketService.sendMessage(CTFEvents.FlagDropped, { roomId: this.playerService.roomId });
                    }
                }
            }
        }

        );
    }
    
    findAvailableTerrainForItem(position: Position, map: BoardCell[][]): Position[] {
        const availablePositions: Position[] = [];
        for (const dir of ADJACENT_POSITIONS) {
            const newX = position.x + dir.x;
            const newY = position.y + dir.y;

            if (this.isValidPosition({ x: newX, y: newY }, map)) {
                availablePositions.push({ x: newX, y: newY });
            }
        }
        for (const dir of EXTENDED_DIRECTIONS) {
            if (availablePositions.length >= 2) break;

            const newX = position.x + dir.x;
            const newY = position.y + dir.y;

            if (this.isValidPosition({ x: newX, y: newY }, map)) {
                availablePositions.push({ x: newX, y: newY });
            }
        }
        return this.shuffleArray(availablePositions);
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
    private shuffleArray<T>(array: T[]): T[] {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    private isValidPosition(position: Position, map: BoardCell[][]): boolean {
        return (
            position.x >= 0 &&
            position.x < map.length &&
            position.y >= 0 &&
            position.y < map[0].length &&
            ITEM_VALID_TERRAINS.has(map[position.x][position.y].tile) &&
            map[position.x][position.y].item.name === '' &&
            !map[position.x][position.y].player
        );
    }
}
