import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TileBarCompomnent } from '@app/components/tile-bar/tile-bar.component';

describe('TileBarCompomnent', () => {
    let component: TileBarCompomnent;
    let fixture: ComponentFixture<TileBarCompomnent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TileBarCompomnent],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(TileBarCompomnent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
