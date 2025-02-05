import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameGridComponent } from './game-grid.component';
import { GridService } from '@app/services/grid-service.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { GameSizes } from '@common/constants';

describe('GameGridComponent', () => {
    let component: GameGridComponent;
    let fixture: ComponentFixture<GameGridComponent>;
    let gridServiceSpy: jasmine.SpyObj<GridService>;

    beforeEach(async () => {
        const gridServiceSpyObj = jasmine.createSpyObj('GridService', [
            'init',
            'getCursorStyle',
            'onDrop',
            'allowDrop',
            'onDragStart',
            'onMouseUp',
            'onMouseDown',
            'resetGrid',
            'getImage',
            'getTileContent',
            'getItem',
            'getItemImage',
            'getItemDescription',
            'getId',
            'createNewGrid',
        ]);
        gridServiceSpyObj.grid$ = of([]);
        gridServiceSpyObj.size = 10;
        gridServiceSpyObj.isTooltipVisible = false;
        gridServiceSpyObj.game = { grid: [] };
        gridServiceSpyObj.objectGrid = { board: [] };

        const snackBarSpyObj = jasmine.createSpyObj('MatSnackBar', ['open']);

        await TestBed.configureTestingModule({
            declarations: [GameGridComponent],
            providers: [
                { provide: GridService, useValue: gridServiceSpyObj },
                { provide: MatSnackBar, useValue: snackBarSpyObj },
            ],
        }).compileComponents();

        gridServiceSpy = TestBed.inject(GridService) as jasmine.SpyObj<GridService>;
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(GameGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize grid on ngOnInit', () => {
        component.ngOnInit();
        expect(gridServiceSpy.init).toHaveBeenCalled();
        expect(component.grid).toEqual([]);
    });

    it('should get cursor style from GridService', () => {
        gridServiceSpy.getCursorStyle.and.returnValue('default');
        expect(component.getCursorStyle()).toBe('default');
    });

    it('should call GridService methods on drag and drop events', () => {
        const mockEvent = new DragEvent('drop');
        component.onDrop(mockEvent);
        expect(gridServiceSpy.onDrop).toHaveBeenCalledWith(mockEvent);

        component.allowDrop(mockEvent);
        expect(gridServiceSpy.allowDrop).toHaveBeenCalledWith(mockEvent);

        component.onDragStart(mockEvent, 0, 0, 'item', 'description');
        expect(gridServiceSpy.onDragStart).toHaveBeenCalledWith(mockEvent, 0, 0, 'item', 'description');
    });

    it('should call GridService methods on mouse events', () => {
        const mockEvent = new MouseEvent('mouseup');
        component.onMouseUp(mockEvent, 0, 0);
        expect(gridServiceSpy.onMouseUp).toHaveBeenCalledWith(mockEvent, 0, 0);

        component.onMouseDown(mockEvent, 0, 0);
        expect(gridServiceSpy.onMouseDown).toHaveBeenCalledWith(mockEvent, 0, 0);
    });

    it('should reset grid', () => {
        component.resetGrid();
        expect(gridServiceSpy.resetGrid).toHaveBeenCalled();
    });

    it('should get image from GridService', () => {
        gridServiceSpy.getImage.and.returnValue('image.png');
        expect(component.getImage(0, 0)).toBe('image.png');
    });

    it('should get tile content from GridService', () => {
        gridServiceSpy.getTileContent.and.returnValue('content');
        expect(component.getTileContent(0, 0)).toBe('content');
    });

    it('should get item from GridService', () => {
        gridServiceSpy.getItem.and.returnValue('item');
        expect(component.getItem(0, 0)).toBe('item');
    });

    it('should get item image from GridService', () => {
        gridServiceSpy.getItemImage.and.returnValue('item.png');
        expect(component.getItemImage(0, 0)).toBe('item.png');
    });

    it('should get item description from GridService', () => {
        gridServiceSpy.getItemDescription.and.returnValue('description');
        expect(component.getItemDescription(0, 0)).toBe('description');
    });

    it('should get tile size', () => {
        expect(component.getTileSize()).toBe('calc(70vmin / 10)');
    });

    it('should get id from GridService', () => {
        gridServiceSpy.getId.and.returnValue('id');
        expect(component.getId(0, 0)).toBe('id');
    });

    it('should get size from GridService', () => {
        expect(component.getSize()).toBe(GameSizes.SMALL);
    });

    it('should get isTooltipVisible from GridService', () => {
        expect(component.getIsTooltipVisible()).toBe(false);
    });
});
