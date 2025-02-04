// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { ItemBarComponent } from './item-bar.component';
// import { DragDropService } from '@app/services/drag-drop.service';
// import { MatTooltipModule } from '@angular/material/tooltip';

// describe('ItemBarComponent', () => {
//     let component: ItemBarComponent;
//     let fixture: ComponentFixture<ItemBarComponent>;
//     let dragDropServiceSpy: jasmine.SpyObj<DragDropService>;

//     beforeEach(async () => {
//         const spy = jasmine.createSpyObj('DragDropService', ['onDragEnd', 'onDragStart', 'setIsDragging']);

//         await TestBed.configureTestingModule({
//             imports: [ItemBarComponent, MatTooltipModule],
//             providers: [{ provide: DragDropService, useValue: spy }],
//         }).compileComponents();

//         dragDropServiceSpy = TestBed.inject(DragDropService) as jasmine.SpyObj<DragDropService>;
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(ItemBarComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should initialize mapSize and mode from sessionStorage', () => {
//         const mockGame = { gridSize: '15', gameMode: 'CTF' };
//         spyOn(sessionStorage, 'getItem').and.returnValue(JSON.stringify(mockGame));
//         component.ngOnInit();
//         // eslint-disable-next-line @typescript-eslint/no-magic-numbers
//         expect(component.mapSize).toBe(15);
//         expect(component.mode).toBe('CTF');
//     });

//     it('should filter items by map size', () => {
//         component.mapSize = 15;
//         const items = [
//             [
//                 { id: '1', image: '', tooltip: '' },
//                 { id: '2', image: '', tooltip: '' },
//             ],
//             [
//                 { id: '3', image: '', tooltip: '' },
//                 { id: '4', image: '', tooltip: '' },
//             ],
//             [
//                 { id: '5', image: '', tooltip: '' },
//                 { id: '6', image: '', tooltip: '' },
//             ],
//         ];
//         const filteredItems = component.filterItemsByMapSize(items);
//         expect(filteredItems.length).toBe(2);
//         expect(filteredItems[0].length).toBe(2);
//     });

//     it('should filter sections by mode', () => {
//         component.mode = 'Classic';
//         const sections = [
//             { label: 'Items Aléatoires', items: [] },
//             { label: 'Drapeau', items: [] },
//             { label: 'Positions de Départ', items: [] },
//         ];
//         const filteredSections = component.filterSectionsByMode(sections);
//         expect(filteredSections.length).toBe(2);
//         expect(filteredSections.find((s) => s.label === 'Drapeau')).toBeUndefined();
//     });

//     it('should call dragDropService.onDragStart on drag start', () => {
//         const event = new DragEvent('dragstart');
//         component.onDragStart(event, 'item-1');
//         expect(dragDropServiceSpy.onDragStart).toHaveBeenCalledWith(event, 'item-1');
//     });

//     it('should call dragDropService.onDragEnd on drag end', () => {
//         const event = new DragEvent('dragend');
//         component.onDragEnd(event);
//         expect(dragDropServiceSpy.onDragEnd).toHaveBeenCalledWith(event);
//     });

//     it('should handle drop event', () => {
//         const event = new DragEvent('drop');
//         const mockDataTransfer = { getData: jasmine.createSpy().and.returnValue('tile-1') };
//         Object.defineProperty(event, 'dataTransfer', { value: mockDataTransfer });
//         const mockTarget = document.createElement('div');
//         Object.defineProperty(event, 'target', { value: mockTarget });

//         spyOn(document, 'getElementById').and.returnValue(mockTarget);

//         component.onDrop(event);

//         expect(dragDropServiceSpy.setIsDragging).toHaveBeenCalledWith(false);
//         expect(mockTarget.style.opacity).toBe('1');
//         expect(mockTarget.draggable).toBe(true);
//         expect(mockTarget.style.cursor).toBe('grab');
//     });

//     it('should prevent default on allowDrop', () => {
//         const event = new DragEvent('dragover');
//         spyOn(event, 'preventDefault');
//         component.allowDrop(event);
//         expect(event.preventDefault).toHaveBeenCalled();
//     });
// });
