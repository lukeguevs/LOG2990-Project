// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { FormsModule } from '@angular/forms';
// import { Router } from '@angular/router';
// import { EditorService } from '@app/services/editor.service';
// import { DescriptionComponent } from './description.component';
// import { of } from 'rxjs';
// import { Grid } from '@app/interfaces/gridTile';

// describe('DescriptionComponent', () => {
//     let component: DescriptionComponent;
//     let fixture: ComponentFixture<DescriptionComponent>;
//     let routerSpy: jasmine.SpyObj<Router>;
//     let editorServiceSpy: jasmine.SpyObj<EditorService>;

//     beforeEach(async () => {
//         const routerSpyObj = jasmine.createSpyObj('Router', ['navigate']);
//         const editorServiceSpyObj = jasmine.createSpyObj('EditorService', ['updateGame', 'validateAndAddMap']);

//         await TestBed.configureTestingModule({
//             imports: [FormsModule, DescriptionComponent],
//             providers: [
//                 { provide: Router, useValue: routerSpyObj },
//                 { provide: EditorService, useValue: editorServiceSpyObj },
//             ],
//         }).compileComponents();

//         routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
//         editorServiceSpy = TestBed.inject(EditorService) as jasmine.SpyObj<EditorService>;
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(DescriptionComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should initialize gameObject from sessionStorage', () => {
//         const mockGame: Grid = {
//             name: 'Test Game',
//             description: 'Test Description',
//         } as Grid;
//         spyOn(sessionStorage, 'getItem').and.returnValue(JSON.stringify(mockGame));
//         component.ngOnInit();
//         expect(component.gameObject).toEqual(mockGame);
//     });

//     it('should reset input styles', () => {
//         const mockEvent = {
//             target: document.createElement('input'),
//         } as unknown as Event;
//         component.reset(mockEvent);
//         expect((mockEvent.target as HTMLElement).style.color).toBe('black');
//         expect((mockEvent.target as HTMLElement).style.border).toBe('5pt solid black');
//     });

//     it('should update existing game on submit', async () => {
//         component.gameObject = { _id: '123', name: 'Test', description: 'Test Desc' } as Grid;
//         editorServiceSpy.updateGame.and.returnValue(of(['Game updated']));
//         spyOn(window, 'alert');
//         await component.onSubmit();
//         expect(editorServiceSpy.updateGame).toHaveBeenCalledWith(component.gameObject);
//         expect(routerSpy.navigate).toHaveBeenCalledWith(['/admin']);
//         expect(window.alert).toHaveBeenCalledWith(['Game updated']);
//     });

//     it('should add new game on submit', async () => {
//         component.gameObject = { name: 'New Test', description: 'New Test Desc' } as Grid;
//         editorServiceSpy.validateAndAddMap.and.returnValue(of(['Game added']));
//         spyOn(window, 'alert');
//         await component.onSubmit();
//         expect(editorServiceSpy.validateAndAddMap).toHaveBeenCalledWith(component.gameObject);
//         expect(routerSpy.navigate).toHaveBeenCalledWith(['/admin']);
//         expect(window.alert).toHaveBeenCalledWith(['Game added']);
//     });

//     it('should highlight missing fields on submit', async () => {
//         component.gameObject = {} as Grid;
//         const descriptionEl = document.createElement('textarea');
//         const nameEl = document.createElement('input');
//         descriptionEl.id = 'description';
//         nameEl.id = 'name';
//         document.body.appendChild(descriptionEl);
//         document.body.appendChild(nameEl);

//         await component.onSubmit();

//         expect(descriptionEl.style.color).toBe('red');
//         expect(descriptionEl.style.border).toBe('5pt solid red');
//         expect(nameEl.style.color).toBe('red');
//         expect(nameEl.style.border).toBe('5pt solid red');

//         document.body.removeChild(descriptionEl);
//         document.body.removeChild(nameEl);
//     });
// });
