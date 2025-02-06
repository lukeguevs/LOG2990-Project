// import { TestBed } from '@angular/core/testing';
// import { GridService } from './grid-service.service';
// import { DragDropService } from '@app/services/drag-drop.service';
//
// describe('GridService', () => {
//     let service: GridService;
//     //let dragDropServiceSpy: jasmine.SpyObj<DragDropService>;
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
//         //dragDropServiceSpy = TestBed.inject(DragDropService) as jasmine.SpyObj<DragDropService>;
//     });
//
//     it('should be created', () => {
//         expect(service).toBeTruthy();
//     });
//
//     describe('onMouseMove', () => {
//         // Test cases for onMouseMove
//     });
//
//     describe('onDragEnd', () => {
//         // Test cases for onDragEnd
//     });
//
//     describe('onMouseUp', () => {
//         // Test cases for onMouseUp
//     });
//
//     describe('onMouseDown', () => {
//         // Test cases for onMouseDown
//     });
//
//     describe('allowDrop', () => {
//         // Test cases for allowDrop
//     });
//
//     describe('onDragStart', () => {
//         // Test cases for onDragStart
//     });
//
//     describe('onDrop', () => {
//         // Test cases for onDrop
//     });
// });
