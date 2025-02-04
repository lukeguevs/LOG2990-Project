import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TileBarComponent } from '@app/components/tile-bar/tile-bar.component';
import { DragDropService } from '@app/services/drag-drop.service';
import { TileTypes } from '@common/constants';

describe('TileBarComponent', () => {
    let component: TileBarComponent;
    let fixture: ComponentFixture<TileBarComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TileBarComponent, MatTooltipModule],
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
        const testTile = TileTypes.WATER;

        component.onClick(testTile);
        expect(component.clicked.emit).toHaveBeenCalledWith(testTile);
    });

    it('should toggle the currentTileDescription on click', () => {
        const testTile = TileTypes.ICE;

        component.onClick(testTile);
        expect(component.currentTileDescription).toBe(testTile);

        component.onClick(testTile);
        expect(component.currentTileDescription).toBe('');
    });

    it('should set currentTileDescription to nothing', () => {
        component.currentTileDescription = 'test';
        const dragService: DragDropService = TestBed.inject(DragDropService);
        dragService.setIsDragging(true);
        expect(component.currentTileDescription).toBe('');
    });
});
