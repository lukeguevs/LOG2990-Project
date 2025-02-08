import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { GameGridComponent } from './game-grid.component';
import { GridService } from '@app/services/grid-service.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { NgOptimizedImage } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';
import { GridVerifier } from '@app/classes/gridVerifier';
import { Html2CanvasWrapper } from '@app/interfaces/wrappers.spec';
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
            'showError',
        ]);
        gridServiceSpyObj.grid$ = of([]);
        gridServiceSpyObj.size = 10;
        gridServiceSpyObj.isTooltipVisible = false;
        gridServiceSpyObj.game = { grid: [] };
        gridServiceSpyObj.objectGrid = { board: [] };

        const snackBarSpyObj = jasmine.createSpyObj('MatSnackBar', ['open']);

        await TestBed.configureTestingModule({
            imports: [GameGridComponent, NgOptimizedImage, MatTooltipModule],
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

    it('should show error message using MatSnackBar', () => {
        const errorMessage = 'Test error message';
        const snackBarSpy = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;

        component.showError(errorMessage);

        expect(snackBarSpy.open).toHaveBeenCalledWith(errorMessage, 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            verticalPosition: 'top',
        });
    });

    describe('saveGrid', () => {
        let validateSpy: jasmine.Spy;
        let takeScreenshotSpy: jasmine.Spy;
        let showErrorSpy: jasmine.Spy;

        beforeEach(() => {
            validateSpy = spyOn(GridVerifier, 'validateGameMapFromFrontend');
            showErrorSpy = spyOn(component, 'showError');
            takeScreenshotSpy = spyOn(component, 'takeScreenshot').and.resolveTo();
            spyOn(component.visibilityChange, 'emit');
        });

        it('should show error and not save if grid is invalid', fakeAsync(() => {
            const errorMessage = 'Invalid grid';
            validateSpy.and.returnValue(errorMessage);
            const wrongGrid = [[]];
            gridServiceSpy.game.grid = wrongGrid;
            gridServiceSpy.createNewGrid.and.returnValue([[]]);

            component.saveGrid();
            tick();

            expect(showErrorSpy).toHaveBeenCalledWith(errorMessage);
            expect(gridServiceSpy.game.grid).toEqual(wrongGrid);
            expect(takeScreenshotSpy).not.toHaveBeenCalled();
            expect(component.visibilityChange.emit).not.toHaveBeenCalled();
        }));

        it('should save grid and take screenshot if grid is valid', fakeAsync(() => {
            validateSpy.and.returnValue(null);
            const newGrid = [[]];
            gridServiceSpy.createNewGrid.and.returnValue(newGrid);

            component.saveGrid();
            tick();

            expect(gridServiceSpy.objectGrid.board).toEqual(component.grid);
            expect(takeScreenshotSpy).toHaveBeenCalled();
            expect(component.visibilityChange.emit).toHaveBeenCalledWith(true);
        }));
    });
    describe('takeScreenshot', () => {
        let querySelectorSpy: jasmine.Spy;
        let html2canvasSpy: jasmine.Spy;
        let setItemSpy: jasmine.Spy;
        let alertSpy: jasmine.Spy;

        beforeEach(() => {
            querySelectorSpy = spyOn(document, 'querySelector');
            // @ts-ignore
            html2canvasSpy = spyOn(Html2CanvasWrapper, 'html2canvas').and.resolveTo({
                toDataURL: jasmine.createSpy().and.returnValue('data:image/png;base64,mockImageData'),
            } as unknown);
            setItemSpy = spyOn(sessionStorage, 'setItem');
            alertSpy = spyOn(window, 'alert');
        });

        it('should take screenshot successfully', fakeAsync(() => {
            querySelectorSpy.and.returnValue({} as Element);
            const mockCanvas = jasmine.createSpyObj('HTMLCanvasElement', ['getContext', 'toDataURL']);
            html2canvasSpy.and.returnValue(Promise.resolve(mockCanvas));
            component.takeScreenshot();

            expect(setItemSpy).toHaveBeenCalled();
            expect(querySelectorSpy).toHaveBeenCalledWith('.grid');
        }));

        it('should not take screenshot if grid element is not found', fakeAsync(() => {
            querySelectorSpy.and.returnValue(null);

            component.takeScreenshot();
            tick();

            expect(querySelectorSpy).toHaveBeenCalledWith('.grid');
            expect(setItemSpy).not.toHaveBeenCalled();
            expect(alertSpy).not.toHaveBeenCalled();
        }));

        it('should alert on error', fakeAsync(() => {
            querySelectorSpy.and.returnValue({} as Element);
            const error = new Error('Element is not attached to a Document');
            html2canvasSpy.and.rejectWith(error);

            component.takeScreenshot();
            tick();

            expect(querySelectorSpy).toHaveBeenCalledWith('.grid');
            expect(setItemSpy).not.toHaveBeenCalled();
            expect(alertSpy).toHaveBeenCalledWith(error);
        }));
    });
});
