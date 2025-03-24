import { Component, OnDestroy, OnInit } from '@angular/core';
import { ItemService } from '@app/services/item/item.service';
import { PlayerService } from '@app/services/player/player.service';
import { Item } from '@common/interfaces';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-inventory-popup',
  imports: [],
  templateUrl: './inventory-popup.component.html',
  styleUrl: './inventory-popup.component.scss'
})
export class InventoryPopUpComponent implements OnInit, OnDestroy{
    inventory: Item[] = [];
    isVisible:boolean = false;
    private _popUpSubscription!: Subscription;
    private _inventorySubscirption!: Subscription;

    constructor(
      private itemService:ItemService,
      private playerService:PlayerService
    ){}

    ngOnInit(): void{
      this.setUpListener();
    }

    setUpListener(){
      this._popUpSubscription = this.itemService.inventoryPopUp.subscribe(() => {
        console.log('POP-UP is shown')
        this.isVisible = true;
      });

      this._inventorySubscirption = this.playerService.inventory$.subscribe((updatedInventory) => {
        console.log("INVENTORY");
        console.log(updatedInventory);
        this.inventory = updatedInventory;
      });
    }

    closePopup(){
      this.isVisible = false;
    }

    ngOnDestroy(){
      this._popUpSubscription.unsubscribe(); 
      this._inventorySubscirption.unsubscribe();
    }
}
