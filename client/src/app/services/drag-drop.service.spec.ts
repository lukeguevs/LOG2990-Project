// import { TestBed } from '@angular/core/testing';
// import { DragDropService } from './drag-drop.service';

// describe('DragDropService', () => {
//     let service: DragDropService;

//     beforeEach(() => {
//         TestBed.configureTestingModule({});
//         service = TestBed.inject(DragDropService);
//     });

//     it('should be created', () => {
//         expect(service).toBeTruthy();
//     });

//     it('should initialize isDragging as false', () => {
//         expect(service.getIsDragging()).toBeFalse();
//     });

//     it('should set isDragging', () => {
//         service.setIsDragging(true);
//         expect(service.getIsDragging()).toBeTrue();
//     });

//     describe('onDragStart', () => {
//         it('should set isDragging to true', () => {
//             const mockEvent = new DragEvent('dragstart');
//             service.onDragStart(mockEvent, 'testItem');
//             expect(service.getIsDragging()).toBeTrue();
//         });

//         it('should set data transfer', () => {
//             const mockEvent = new DragEvent('dragstart');
//             Object.defineProperty(mockEvent, 'dataTransfer', {
//                 value: jasmine.createSpyObj('DataTransfer', ['setData']),
//             });
//             service.onDragStart(mockEvent, 'testItem');
//             expect(mockEvent.dataTransfer?.setData).toHaveBeenCalledWith('text', 'testItem');
//         });

//         it('should modify target element style', () => {
//             const mockTarget = document.createElement('div');
//             const mockEvent = new DragEvent('dragstart');
//             Object.defineProperty(mockEvent, 'target', { value: mockTarget });
//             service.onDragStart(mockEvent, 'testItem');
//             expect(mockTarget.style.opacity).toBe('0.25');
//             expect(mockTarget.draggable).toBeFalse();
//         });
//     });

//     describe('onDragEnd', () => {
//         it('should set isDragging to false', (done) => {
//             const mockEvent = new DragEvent('dragend');
//             service.setIsDragging(true);
//             service.onDragEnd(mockEvent);
//             setTimeout(() => {
//                 expect(service.getIsDragging()).toBeFalse();
//                 done();
//             }, 10);
//         });

//         it('should reset target element style if not dropped', (done) => {
//             const mockTarget = document.createElement('div');
//             const mockEvent = new DragEvent('dragend');
//             Object.defineProperty(mockEvent, 'target', { value: mockTarget });
//             service.setIsDragging(true);
//             service.onDragEnd(mockEvent);
//             setTimeout(() => {
//                 expect(mockTarget.style.opacity).toBe('1');
//                 expect(mockTarget.style.cursor).toBe('grab');
//                 expect(mockTarget.draggable).toBeTrue();
//                 done();
//             }, 10);
//         });

//         it('should handle item-container parent', () => {
//             const mockParent = document.createElement('div');
//             mockParent.classList.add('item-container');
//             const mockTarget = document.createElement('div');
//             mockParent.appendChild(mockTarget);
//             const mockEvent = new DragEvent('dragend');
//             Object.defineProperty(mockEvent, 'target', { value: mockTarget });
//             service.onDragEnd(mockEvent);
//             expect(mockTarget.style.opacity).toBe('1');
//             expect(mockTarget.draggable).toBeTrue();
//             expect(mockTarget.style.cursor).toBe('grab');
//         });

//         it('should handle tile parent', () => {
//             const mockParent = document.createElement('div');
//             mockParent.classList.add('tile');
//             const mockTarget = document.createElement('div');
//             mockParent.appendChild(mockTarget);
//             const mockEvent = new DragEvent('dragend');
//             Object.defineProperty(mockEvent, 'target', { value: mockTarget });
//             const preventDefaultSpy = spyOn(mockEvent, 'preventDefault');
//             service.onDragEnd(mockEvent);
//             expect(preventDefaultSpy).toHaveBeenCalled();
//             expect(mockTarget.style.opacity).toBe('1');
//             expect(mockTarget.draggable).toBeTrue();
//             expect(mockTarget.style.cursor).toBe('grab');
//         });
//     });
// });
