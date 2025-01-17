import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemBarComponent } from '@app/components/item-bar/item-bar.component';

describe('ItemBarComponent', () => {
    let component: ItemBarComponent;
    let fixture: ComponentFixture<ItemBarComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ItemBarComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ItemBarComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
