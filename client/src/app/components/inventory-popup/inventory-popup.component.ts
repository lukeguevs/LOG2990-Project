import { Component, OnDestroy, OnInit } from '@angular/core';
import { ItemService } from '@app/services/item/item.service';
import { PlayerService } from '@app/services/player/player.service';
import { ItemId } from '@common/enums';
import { Item } from '@common/interfaces';
import { Position } from '@common/types';
import { Subscription } from 'rxjs';
import { GameModeService } from '@app/services/game-mode/game-mode.service';

@Component({
    selector: 'app-inventory-popup',
    templateUrl: './inventory-popup.component.html',
    standalone: true,
    styleUrls: ['./inventory-popup.component.scss'],
})
export class InventoryPopUpComponent implements OnInit, OnDestroy {
  inventory: Item[] = [];
  isVisible: boolean = false;
  private _popUpSubscription!: Subscription;
  private _inventorySubscription!: Subscription;

  constructor(
    private itemService: ItemService,
    private playerService: PlayerService,
    private gameModeService: GameModeService,
  ) {}

  ngOnInit(): void {
    this.setUpListener();
  }

  setUpListener() {
    this._popUpSubscription = this.itemService.inventoryPopUp.subscribe(() => {
      this.isVisible = true;
    });

    this._inventorySubscription = this.playerService.inventory$.subscribe((updatedInventory) => {
      this.inventory = updatedInventory;
    });
  }

  closePopup() {
    if (this.getSelectedItemsCount() === 2) {
      this.removeItem();
      this.isVisible = false;
    }
  }

  getSelectedItemsCount(): number {
    return this.inventory.filter(item => item.selected === false).length;
  }

  removeItem(): void {
    const removedItem = this.inventory.filter(item => item.selected === true);
    if (removedItem[0].id === ItemId.ITEM_FLAG) {
      this.gameModeService.flagHolder = undefined;
    }
    this.inventory = this.inventory.filter(item => item.selected === false);
    console.log(this.inventory);

    this.playerService.removeItemFromInventory(removedItem[0]);
    this.playerService.updateInventory(this.inventory);
    console.log(this.playerService.player.position as Position);
    this.itemService.itemSwapped(removedItem[0].id as ItemId);
  }

  toggleItem(item: Item) {
    this.inventory.forEach(i => i.selected = false);
    item.selected = !item.selected;
  }

  getItemName(itemId: string): string {
    return itemId.replace(/^item-\d+-/, '');
  }

  ngOnDestroy() {
    this._popUpSubscription.unsubscribe();
    this._inventorySubscription.unsubscribe();
  }
}
