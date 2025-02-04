// import { HttpResponse } from '@angular/common/http';
// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { provideHttpClientTesting } from '@angular/common/http/testing';
// import { CommunicationService } from '@app/services/communication.service';
// import { of } from 'rxjs';
// import SpyObj = jasmine.SpyObj;
// import { EditorCreatorPageComponent } from '@app/pages/editor-creator-page/editor-creator-page.component';

// describe('EditorCreatorPageComponent', () => {
//     let component: EditorCreatorPageComponent;
//     let fixture: ComponentFixture<EditorCreatorPageComponent>;
//     let communicationServiceSpy: SpyObj<CommunicationService>;

//     beforeEach(async () => {
//         communicationServiceSpy = jasmine.createSpyObj('CommunicationService', ['basicGet', 'basicPost']);
//         communicationServiceSpy.basicGet.and.returnValue(of({ title: '', body: '' }));
//         communicationServiceSpy.basicPost.and.returnValue(of(new HttpResponse<string>({ status: 201, statusText: 'Created' })));

//         await TestBed.configureTestingModule({
//             imports: [EditorCreatorPageComponent],
//             providers: [
//                 {
//                     provide: CommunicationService,
//                     useValue: communicationServiceSpy,
//                 },
//                 provideHttpClientTesting(),
//             ],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(EditorCreatorPageComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });
// });
