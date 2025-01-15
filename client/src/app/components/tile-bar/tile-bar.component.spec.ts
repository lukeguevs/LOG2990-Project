import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TileBarComponent } from '@app/components/tile-bar/tile-bar.component';

describe('TileBarComponent', () => {
    let component: TileBarComponent;
    let fixture: ComponentFixture<TileBarComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TileBarComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(TileBarComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
