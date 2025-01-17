import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TileBarComponent } from '@app/components/tile-bar/tile-bar.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { By } from '@angular/platform-browser';

describe('TileBarComponent', () => {
    let component: TileBarComponent;
    let fixture: ComponentFixture<TileBarComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TileBarComponent, MatTooltipModule], // Import the standalone component and its dependencies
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

    it('should emit clicked event when a tile is clicked', () => {
        spyOn(component.clicked, 'emit');
        const testTile = 'Water';

        component.onClick(testTile);
        expect(component.clicked.emit).toHaveBeenCalledWith(testTile);
    });

    it('should toggle the currentTileDescription on click', () => {
        const testTile = 'Ice';

        component.onClick(testTile);
        expect(component.currentTileDescription).toBe(testTile);

        component.onClick(testTile);
        expect(component.currentTileDescription).toBe('');
    });

    it('should display the correct tooltip for a tile', () => {
        const tileDescriptions = component.tileDescriptions;
        const tileElements = fixture.debugElement.queryAll(By.css('.tile'));

        tileElements.forEach((tileElement, index) => {
            const tileName = component.tiles[index];
            const tooltip = tileDescriptions.get(tileName);
            expect(tileElement.nativeElement.getAttribute('matTooltip')).toBe(tooltip);
        });
    });
});
