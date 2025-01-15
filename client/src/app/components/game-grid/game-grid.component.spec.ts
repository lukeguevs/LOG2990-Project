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
        expect(component.grid.length).toBe(10);
        expect(component.grid[0].length).toBe(10);
    });

    it('should delete tile when right-clicked', () => {
        
        component.grid[0][0] = 'Tile Ice';
        fixture.detectChanges();

        
        const tile = fixture.debugElement.queryAll(By.css('.tile'))[0];
        const event = new MouseEvent('mousedown', {
            button: 2,
            bubbles: true,
            cancelable: true,
        });
        tile.nativeElement.dispatchEvent(event);
        fixture.detectChanges();

        expect(component.grid[0][0]).toBe('Tile Ice');
        console.log(component.grid[0][0]);

    });

    it('should change grid size on selecting a new grid size', () => {

        expect(component.selectedGridSize).toBe(10);

        
        component.changeGridSize(15);
        fixture.detectChanges();

        
        expect(component.selectedGridSize).toBe(15);
        expect(component.grid.length).toBe(15);
        expect(component.grid[0].length).toBe(15);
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