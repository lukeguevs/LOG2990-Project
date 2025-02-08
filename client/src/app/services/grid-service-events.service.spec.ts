// import { TestBed } from '@angular/core/testing';
// import { DragDropService } from '@app/services/drag-drop.service';
// import { GAME_DATA, ItemTypes, TileTypes } from '@common/constants';
// import { take } from 'rxjs';
// import { GridService } from './grid-service.service';
//
// describe('GridService', () => {
//     let service: GridService;
//     let dragDropServiceSpy: jasmine.SpyObj<DragDropService>;
//
//     beforeEach(() => {
//         const spy = jasmine.createSpyObj('DragDropService', [
//             'setItemCounter',
//             'setDraggable',
//             'decrementItemCounter',
//             'onDragEnd',
//             'incrementItemCounter',
//             'onDragStart',
//             'setIsDragging',
//             'giveItemId',
//         ]);
//
//         TestBed.configureTestingModule({
//             providers: [GridService, { provide: DragDropService, useValue: spy }],
//         });
//
//         service = TestBed.inject(GridService);
//         dragDropServiceSpy = TestBed.inject(DragDropService) as jasmine.SpyObj<DragDropService>;
//     });
//
//     it('should be created', () => {
//         expect(service).toBeTruthy();
//     });
//
//     describe('onMouseMove', () => {
//         let mockEvent: MouseEvent;
//         let preventDefaultSpy: jasmine.Spy;
//         beforeEach(() => {
//             mockEvent = new MouseEvent('mousemove');
//             preventDefaultSpy = spyOn(mockEvent, 'preventDefault');
//
//         });
//
//         it('should set isMoving to true', () => {
//             service.isDragging = true;
//             service.onMouseMove(mockEvent);
//             expect(service.isMoving).toBeTrue();
//         });
//
//         it('should return early if not dragging ', () => {
//             service.isDragging = false;
//             service.onMouseMove(mockEvent);
//             expect(preventDefaultSpy).not.toHaveBeenCalled();
//             expect(service.isMoving).toBe(false);
//         });
//
//         it('should call preventDefault when dragging', () => {
//             service.isDragging = true;
//             service.onMouseMove(mockEvent);
//             expect(preventDefaultSpy).toHaveBeenCalled();
//         });
//
//         // it('should update tile and handle existing item if target has data-row and data-col attributes', () => {
//         //     service.isDragging = true;
//         //     let mockParent = document.createElement('div');
//         //     mockParent.classList.add('tile');
//         //     mockParent.setAttribute('data-row', '0');
//         //     mockParent.setAttribute('data-col', '0');
//
//         //     const mockTarget = document.createElement('div');
//         //     mockParent.appendChild(mockTarget);
//         //     Object.defineProperty(mockEvent, 'target', { value: mockTarget });
//         //     let updateTileSpy = spyOn(service, 'updateTile');
//         //     spyOn(service, 'handleTileUpdate');
//
//         //     service.onMouseMove(mockEvent);
//         //     expect(updateTileSpy).toHaveBeenCalledWith(0, 0);
//         //     expect(service.handleTileUpdate).toHaveBeenCalled();
//         // });
//     });
//
//     describe('onDragEnd', () => {
//         let mockEvent: DragEvent
//         let dragDropServiceSpy: jasmine.SpyObj<DragDropService>;
//         beforeEach(() => {
//             mockEvent = new DragEvent('dragend');
//             dragDropServiceSpy = jasmine.createSpyObj('DragDropService', ['onDragEnd']);
//             service['dragDropService'] = dragDropServiceSpy;
//         });
//         it('should call onDragEnd of DragDropService', () => {
//             service.onDragEnd(mockEvent);
//
//             expect(dragDropServiceSpy.onDragEnd).toHaveBeenCalledWith(mockEvent);
//         });
//         it('should make the tooltip invisible', () => {
//             service.onDragEnd(mockEvent);
//             expect(service.isTooltipVisible).toBeFalse();
//         });
//     });
//
//     describe('onMouseUp', () => {
//         let mockEvent: MouseEvent;
//         let updateItemSpy: jasmine.Spy;
//
//         beforeEach(() => {
//             mockEvent = new MouseEvent('mouseup', { button: 2 });
//             updateItemSpy = spyOn(service, 'updateItem');
//             service.isDeleting = true;
//             service.isMoving = false;
//             service.isDragging = true;
//         });
//
//         it('should call updateItem if conditions are met', () => {
//
//             service.onMouseUp(mockEvent, 1, 1);
//
//             expect(updateItemSpy).toHaveBeenCalledWith(1, 1);
//         });
//
//         it('should not call updateItem if not deleting or moving', () => {
//             service.isDeleting = false;
//             service.isMoving = false;
//
//             service.onMouseUp(mockEvent, 1, 1);
//
//             expect(updateItemSpy).not.toHaveBeenCalled();
//         });
//
//         it('should set flags to false after mouse up', () => {
//             service.onMouseUp(mockEvent, 1, 1);
//
//             expect(service.isDeleting).toBeFalse();
//             expect(service.isDragging).toBeFalse();
//             expect(service.isMoving).toBeFalse();
//         });
//
//         it('should call preventDefault', () => {
//             const preventDefaultSpy = spyOn(mockEvent, 'preventDefault');
//
//             service.onMouseUp(mockEvent, 1, 1);
//
//             expect(preventDefaultSpy).toHaveBeenCalled();
//         });
//     });
//
//     describe('onMouseDown', () => {
//         let mockEvent: MouseEvent;
//         let handleTileUpdateSpy: jasmine.Spy;
//         beforeEach(() => {
//             mockEvent = new MouseEvent('mousedown', { button: 0 });
//             handleTileUpdateSpy = spyOn(service, 'handleTileUpdate');
//             const centerContent = document.createElement('div');
//             centerContent.className = 'center-content';
//             centerContent.setAttribute('data-row', '0');
//             centerContent.setAttribute('data-col', '0');
//             Object.defineProperty(mockEvent, 'target', { value: centerContent });
//             sessionStorage.setItem('gameToEdit', JSON.stringify(GAME_DATA));
//             service.init();
//         });
//
//         it('should set isDeleting and isDragging to true and isDeleting to false if a tile is clicked on grid', () => {
//             service.clickedTile = TileTypes.ICE;
//             service.onMouseDown(mockEvent, 0, 0);
//             expect(service.isDragging).toBeTrue();
//             expect(service.isDeleting).toBeFalse();
//         });
//
//         it('should set isDragging to true and isDeleting to true on right click', () => {
//             Object.defineProperty(mockEvent, 'button', { value: 2 });
//             service.onMouseDown(mockEvent, 0, 0);
//             expect(service.isDragging).toBeTrue();
//             expect(service.isDeleting).toBeTrue();
//         });
//
//         it('should not do anything if a different mouse button is clicked', () => {
//             Object.defineProperty(mockEvent, 'button', { value: 1 });
//             service.onMouseDown(mockEvent, 0, 0);
//             expect(service.isDragging).toBeFalse();
//             expect(service.isDeleting).toBeFalse();
//         });
//
//         it('should call handleTileUpdate if item exists', () => {
//             service.grid$.pipe(take(1)).subscribe((grid) => {
//                 grid[0][0].item.name = 'item';
//             });
//
//             service.onMouseDown(mockEvent, 0, 0);
//             expect(handleTileUpdateSpy).toHaveBeenCalled();
//         });
//     });
//
//     describe('allowDrop', () => {
//         let mockEvent: DragEvent
//         let mockTarget: HTMLElement
//         let preventDefaultSpy: jasmine.Spy
//         beforeEach(() => {
//             mockEvent = new DragEvent('dragover');
//             mockTarget = document.createElement('div');
//             mockTarget.setAttribute('id', TileTypes.ICE);
//             preventDefaultSpy = spyOn(mockEvent, 'preventDefault');
//             Object.defineProperty(mockEvent, 'target', { value: mockTarget });
//         });
//
//         it('should not call preventDefault if the tile is not a terrain tile', () => {
//             mockTarget.setAttribute('id', TileTypes.WALL);
//             service.allowDrop(mockEvent);
//             expect(preventDefaultSpy).not.toHaveBeenCalled();
//         });
//
//         it('should not call preventDefault if the tile has more than one child', () => {
//             const mockTile = document.createElement('div');
//             mockTile.appendChild(mockTarget);
//             const mockItem = document.createElement('div');
//             mockTile.appendChild(mockItem);
//             service.allowDrop(mockEvent);
//             expect(preventDefaultSpy).not.toHaveBeenCalled();
//         });
//
//         it('should not call preventDefault if the tile is a terrain tile', () => {
//             service.allowDrop(mockEvent);
//             expect(preventDefaultSpy).not.toHaveBeenCalled();
//         });
//     });
//
//     describe('onDragStart', () => {
//         let mockEvent: DragEvent;
//         beforeEach(() => {
//             mockEvent = new DragEvent('dragstart');
//             service.onDragStart(mockEvent, 0, 0, ItemTypes.ITEM, ItemTypes.ITEM);
//         })
//         it('should set isToolVisible to true', () => {
//             expect(service.isTooltipVisible).toBeTrue();
//         });
//
//         it('should change draggedItemCoords', () => {
//             expect(service.draggedItemCoords).toEqual([0,0]);
//         });
//
//         it('should call dragDropService', () => {
//             expect(dragDropServiceSpy.onDragStart).toHaveBeenCalledWith(mockEvent, ItemTypes.ITEM, ItemTypes.ITEM);
//         })
//     });
//
//     describe('onDrop', () => {
//         let mockEvent: DragEvent;
//         let mockTarget: HTMLElement;
//
//         beforeEach(() => {
//             mockEvent = new DragEvent('drop');
//             const mockDataTransfer = new DataTransfer();
//             mockDataTransfer.setData('text', 'test-item,test description');
//             Object.defineProperty(mockEvent, 'dataTransfer', { value: mockDataTransfer });
//             mockTarget = document.createElement('div');
//             mockTarget.setAttribute('data-row', '0');
//             mockTarget.setAttribute('data-col', '0');
//             Object.defineProperty(mockEvent, 'target', { value: mockTarget });
//             dragDropServiceSpy.giveItemId.and.returnValue('item-1');
//         });
//
//         it('should set dragDropService.isDragging to false', () => {
//             service.onDrop(mockEvent);
//             expect(dragDropServiceSpy.setIsDragging).toHaveBeenCalledWith(false);
//         });
//
//         it('should handle a drop event', () => {
//             service.grid$.pipe(take(1)).subscribe((grid) => {
//                 expect(grid[0][0].item.name).toBe('item-1');
//                 expect(grid[0][0].item.description).toBe('test description');
//             });
//         });
//
//
//
//
//
//     });
// });
