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

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize the grid with the default size (10x10)', () => {
        window.history.replaceState({}, '');
        component.ngOnInit();
        const sizeTen = 10;
        expect(component.grid.length).toBe(sizeTen);
        expect(component.grid[0].length).toBe(sizeTen);
    });

    it('should set the grid size based on mapSize', () => {
        const sizeTen = 10;
        const sizeFifteen = 15;
        const sizeTwenty = 20;

        component.mapSize = '15x15';
        component.setGridSize();
        expect(component.selectedGridSize).toBe(sizeFifteen);

        component.mapSize = '10x10';
        component.setGridSize();
        expect(component.selectedGridSize).toBe(sizeTen);

        component.mapSize = '20x20';
        component.setGridSize();
        expect(component.selectedGridSize).toBe(sizeTwenty);
    });

    it('should update the tile correctly when called', () => {
        component.clickedObject = 'Ice';
        component.updateTile(0, 0);
        expect(component.grid[0][0]).toBe('Ice');

        component.isDeleting = true;
        component.updateTile(0, 0);
        expect(component.grid[0][0]).toBe('TuileDeBase');
    });

    it('should set dragging and deletion states correctly on mouse down', () => {
        const event = new MouseEvent('mousedown', { button: 0 });
        spyOn(component, 'updateTile');
        component.onMouseDown(event, 0, 0);
        expect(component.isDragging).toBe(true);
        expect(component.isDeleting).toBe(false);
        expect(component.updateTile).toHaveBeenCalledWith(0, 0);

        const deleteEvent = new MouseEvent('mousedown', { button: 2 });
        component.onMouseDown(deleteEvent, 0, 0);
        expect(component.isDragging).toBe(true);
        expect(component.isDeleting).toBe(true);
    });
    describe('onMouseMove', () => {
        let event: MouseEvent;
        let tile: HTMLElement;

        beforeEach(() => {
            fixture.detectChanges(); // Ensure the component is rendered
            tile = fixture.debugElement.nativeElement.querySelector('.tile'); // Find a tile element
            event = new MouseEvent('mousemove', { bubbles: true });
        });

        it('should not call updateTile if not dragging', () => {
            component.isDragging = false;
            spyOn(component, 'updateTile');

            tile.dispatchEvent(event);

            expect(component.updateTile).not.toHaveBeenCalled();
        });

        it('should call updateTile with correct arguments if dragging and target is a tile', () => {
            component.isDragging = true;
            component.clickedObject = 'Water';
            spyOn(component, 'updateTile');

            tile.setAttribute('data-row', '0');
            tile.setAttribute('data-col', '0');

            tile.dispatchEvent(event);

            expect(component.updateTile).toHaveBeenCalledWith(0, 0);
        });

        it('should not call updateTile if dragging and target is not a tile', () => {
            component.isDragging = true;
            spyOn(component, 'updateTile');

            const nonTile = fixture.debugElement.nativeElement.querySelector('.grid');
            nonTile.dispatchEvent(event);

            expect(component.updateTile).not.toHaveBeenCalled();
        });

        it('should call updateTile with correct rowIndex and colIndex based on attributes', () => {
            component.isDragging = true;
            spyOn(component, 'updateTile');

            tile.setAttribute('data-row', '2');
            tile.setAttribute('data-col', '3');

            tile.dispatchEvent(event);

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(component.updateTile).toHaveBeenCalledWith(2, 3);
        });
    });

    it('should change the component based on window state', () => {
        window.history.replaceState({ gameName: 'My Game', gameMode: 'Classique', mapSize: '15x15' }, '');
        component.ngOnInit();
        expect(component.gameName).toBe('My Game');
    });

    it('should stop dragging on mouse up', () => {
        const event = new MouseEvent('mouseup');
        component.isDragging = true;
        component.onMouseUp(event);
        expect(component.isDragging).toBe(false);
    });

    it('should prevent the context menu on right-click', () => {
        const event = new MouseEvent('contextmenu');
        spyOn(event, 'preventDefault');

        component.onContextMenu(event);

        expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should update the tile when clicked', () => {
        component.clickedObject = 'Porte';
        spyOn(component, 'updateTile');
        component.onTileClick(0, 0);
        expect(component.updateTile).toHaveBeenCalledWith(0, 0);
    });

    it('should return the correct tile content', () => {
        component.grid[0][0] = 'Eau';
        expect(component.getTileContent(0, 0)).toBe('Eau');
        expect(component.getTileContent(1, 1)).toBe('TuileDeBase');
    });

    it('should calculate tile size correctly based on grid size', () => {
        component.selectedGridSize = 10;
        expect(component.getTileSize()).toBe('calc(70vmin / 10)');

        component.selectedGridSize = 20;
        expect(component.getTileSize()).toBe('calc(70vmin / 20)');
    });

    it('should call initializeGrid when the reset button is clicked', () => {
        spyOn(component, 'initializeGrid');
        const resetButton = fixture.debugElement.query(By.css('.button'));
        resetButton.triggerEventHandler('click', null);
        expect(component.initializeGrid).toHaveBeenCalled();
    });

    it('should reset the grid when initializeGrid is called', () => {
        component.grid = [
            ['Tile1', 'Tile2'],
            ['Tile3', 'Tile4'],
        ];
        component.selectedGridSize = 2;
        component.initializeGrid();
        expect(component.grid.length).toBe(2);
        expect(component.grid[0].length).toBe(2);
        expect(component.grid).toEqual([
            ['TuileDeBase', 'TuileDeBase'],
            ['TuileDeBase', 'TuileDeBase'],
        ]);
    });

    it('should toggle the door state when clicked', () => {
        
        component.grid = [
            ['Porte', '', ''],
            ['', '', ''],
            ['', '', ''],
        ];
        component.clickedObject = 'Porte';
        component.isDeleting = false;
    
        
        component.updateTile(0, 0);
    
        
        expect(component.grid[0][0]).toBe('PorteOuverte');
    
        
        component.updateTile(0, 0);
    
        
        expect(component.grid[0][0]).toBe('Porte');
    });


});
