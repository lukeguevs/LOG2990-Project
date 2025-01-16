import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameGridComponent } from '@app/components/game-grid/game-grid.component';
import { By } from '@angular/platform-browser';

describe('GameGridComponent', () => {
    let component: GameGridComponent;
    let fixture: ComponentFixture<GameGridComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [GameGridComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(GameGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize the grid with default size', () => {
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        expect(component.grid.length).toBe(10);
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        expect(component.grid[0].length).toBe(10);
    });

    it('should delete tile when right-clicked', () => {
        component.grid[0][0] = 'Tile Ice';
        fixture.detectChanges();

        const event = new MouseEvent('mousedown', {
            button: 2,
            bubbles: true,
            cancelable: true,
        });

        const rowIndex = 0;
        const colIndex = 0;

        spyOn(component, 'updateTile').and.callThrough();

        component.onMouseDown(event, rowIndex, colIndex);
        fixture.detectChanges();

        expect(component.updateTile).toHaveBeenCalledWith(rowIndex, colIndex);
        expect(component.grid[rowIndex][colIndex]).toBe(' ');
    });

    it('should correctly update the tile when clicked and dragged', () => {
        component.clickedObject = 'Ice Tile';
        fixture.detectChanges();

        const tile = fixture.debugElement.queryAll(By.css('.tile'))[0];
        const event = new MouseEvent('mousedown', { button: 0 });
        tile.nativeElement.dispatchEvent(event);

        expect(component.grid[0][0]).toBe('Ice Tile');
    });
});
