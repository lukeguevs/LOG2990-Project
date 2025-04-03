import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

import { InventoryPopUpComponent } from './inventory-popup.component';

describe('InventoryPopComponent', () => {
    let component: InventoryPopUpComponent;
    let fixture: ComponentFixture<InventoryPopUpComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [InventoryPopUpComponent],
            providers: [provideHttpClient(), provideHttpClientTesting()],
        }).compileComponents();

        fixture = TestBed.createComponent(InventoryPopUpComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
