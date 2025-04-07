import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';

import { InventoryPopUpComponent } from './inventory-popup.component';
import { ItemService } from '@app/services/item/item.service';
import { PlayerService } from '@app/services/player/player.service';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { TimeService } from '@app/services/time/time.service';
import { ItemId } from '@common/enums';
import { Item } from '@common/interfaces';
import { FLAG, SHIELD_ITEM } from '@common/constants.spec';

fdescribe('InventoryPopUpComponent', () => {
    let component: InventoryPopUpComponent;
    let fixture: ComponentFixture<InventoryPopUpComponent>;
    let mockItemService: jasmine.SpyObj<ItemService>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;
    let mockGameModeService: jasmine.SpyObj<GameModeService>;
    let mockTimeService: jasmine.SpyObj<TimeService>;

    const mockFlag: Item = FLAG;
    const mockShield: Item = SHIELD_ITEM

    const mockInventory: Item[] = [
        { ...mockFlag },
        { ...mockShield}
    ];

    beforeEach(async () => {
        mockItemService = jasmine.createSpyObj('ItemService', ['itemSwapped'], {
            inventoryPopUp: of(null)
        });
        mockPlayerService = jasmine.createSpyObj('PlayerService', ['removeItemFromInventory', 'updateInventory'], {
            inventory$: of(mockInventory)
        });
        mockGameModeService = jasmine.createSpyObj('GameModeService', [], { flagHolder: undefined });
        mockTimeService = jasmine.createSpyObj('TimeService', ['getTimeObservable']);
        mockTimeService.getTimeObservable.and.returnValue(of(10));

        await TestBed.configureTestingModule({
            imports: [InventoryPopUpComponent],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: ItemService, useValue: mockItemService },
                { provide: PlayerService, useValue: mockPlayerService },
                { provide: GameModeService, useValue: mockGameModeService },
                { provide: TimeService, useValue: mockTimeService }
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(InventoryPopUpComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize subscriptions', () => {
        expect(component['_popUpSubscription']).toBeDefined();
        expect(component['_inventorySubscription']).toBeDefined();
        expect(component['_timeSubscription']).toBeDefined();
    });

    it('should set isVisible to true when inventoryPopUp emits', () => {
        expect(component.isVisible).toBeTrue();
    });

    it('should update inventory when inventory$ emits', () => {
        expect(component.inventory).toEqual(mockInventory);
    });

    it('should set endTurn to true when time <= 0', () => {
        mockTimeService.getTimeObservable.and.returnValue(of(0));
        component.setUpListener();
        expect(component['_endTurn']).toBeTrue();
    });

    it('should close popup and remove item when endTurn is true', () => {
        component['_endTurn'] = true;
        component['_isVisible'] = true;
        spyOn(component['playerService'], 'removeItemFromInventory').and.callThrough();
        
        component.closePopup();
        
        expect(component['playerService'].removeItemFromInventory).toHaveBeenCalled();
        expect(component.isVisible).toBeFalse();
        expect(component['_endTurn']).toBeFalse();
    });

    it('should close popup and remove selected item when 2 items are selected', () => {
        component['_inventory'] = [
            { ...mockFlag, selected: true },
            { ...mockShield }
        ];
        spyOn(component['playerService'], 'removeItemFromInventory').and.callThrough();
        
        component.closePopup();
        
        expect(component['playerService'].removeItemFromInventory).toHaveBeenCalled();
        expect(component.isVisible).toBeFalse();
    });

    it('should get correct selected items count', () => {
        component['_inventory'] = [
            { ...mockFlag, selected: false },
            { ...mockShield}
        ];
        expect(component.getSelectedItemsCount()).toBe(1);
    });

    it('should remove item and update flagHolder if item is flag', () => {
        component['_inventory'] = [{ ...mockFlag, selected: true }];
        component.removeItem();
        
        expect(component['gameModeService'].flagHolder).toBeUndefined();
        expect(component['playerService'].removeItemFromInventory).toHaveBeenCalledWith(mockFlag);
        expect(component.inventory.length).toBe(0);
    });

    it('should toggle item selection', () => {
        component['_inventory'] = [...mockInventory];
        component.toggleItem(mockFlag);
        
        const foundItem = component.inventory.find(item => item.uniqueId === mockFlag.uniqueId);
        expect(foundItem?.selected).toBeTrue();
        expect(component.inventory[1].selected).toBeFalse();
    });

    it('should get correct item name', () => {
        expect(component.getItemName(ItemId.ITEM_FLAG)).toBe('Drapeau');
        expect(component.getItemName('item-2-test')).toBe('test');
    });

    it('should unsubscribe on destroy', () => {
        const popUpUnsubscribeSpy = spyOn(component['_popUpSubscription'], 'unsubscribe');
        const inventoryUnsubscribeSpy = spyOn(component['_inventorySubscription'], 'unsubscribe');
        const timeUnsubscribeSpy = spyOn(component['_timeSubscription'], 'unsubscribe');
        
        component.ngOnDestroy();
        
        expect(popUpUnsubscribeSpy).toHaveBeenCalled();
        expect(inventoryUnsubscribeSpy).toHaveBeenCalled();
        expect(timeUnsubscribeSpy).toHaveBeenCalled();
    });
});