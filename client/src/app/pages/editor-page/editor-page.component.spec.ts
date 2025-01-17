import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditorPageComponent } from './editor-page.component';
import { TileBarComponent } from '@app/components/tile-bar/tile-bar.component';
import { ItemBarComponent } from '@app/components/item-bar/item-bar.component';
import { GameGridComponent } from '@app/components/game-grid/game-grid.component';

describe('EditorPageComponent', () => {
    let component: EditorPageComponent;
    let fixture: ComponentFixture<EditorPageComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                EditorPageComponent, // Include the standalone component itself
                TileBarComponent, // Import dependencies
                ItemBarComponent,
                GameGridComponent,
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(EditorPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should update clickedObject when onItemClick is called', () => {
        const testItem = 'Test Item';
        component.onItemClick(testItem);
        expect(component.clickedObject).toBe(testItem);
    });

    it('should alert the correct coordinates when onTileDropped is called', () => {
        spyOn(window, 'alert');
        const mockEvent = { rowIndex: 2, colIndex: 3 };
        component.onTileDropped(mockEvent);
        expect(window.alert).toHaveBeenCalledWith('Item dropped at row: 2, col: 3');
    });
});
