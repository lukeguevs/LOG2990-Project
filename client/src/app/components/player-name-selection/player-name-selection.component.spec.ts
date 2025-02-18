// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { PlayerNameSelectionComponent } from './player-name-selection.component';
// import { Router } from '@angular/router';
// import { FormsModule } from '@angular/forms';

// describe('PlayerNameSelectionComponent', () => {
//     let component: PlayerNameSelectionComponent;
//     let fixture: ComponentFixture<PlayerNameSelectionComponent>;
//     let routerSpy: jasmine.SpyObj<Router>;

//     beforeEach(async () => {
//         routerSpy = jasmine.createSpyObj('Router', ['navigate']);

//         await TestBed.configureTestingModule({
//             imports: [FormsModule, PlayerNameSelectionComponent],
//             providers: [{ provide: Router, useValue: routerSpy }],
//         }).compileComponents();

//         fixture = TestBed.createComponent(PlayerNameSelectionComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should return true when validateUsername is called with a non-empty username', () => {
//         component.username = 'testUser';
//         expect(component.validateUsername()).toBeTrue();
//     });

//     it('should return false when validateUsername is called with an empty username', () => {
//         component.username = ' ';
//         expect(component.validateUsername()).toBeFalse();
//     });

//     it('should emit isVisibleChange and set isVisible to false when xButtonClick is called', () => {
//         spyOn(component.isVisibleChange, 'emit');

//         component.xButtonClick();

//         expect(component.isVisible).toBeFalse();
//         expect(component.isVisibleChange.emit).toHaveBeenCalledWith(false);
//     });

//     it('should emit isVisibleChange, set isVisible to false, and navigate when validateButtonClick is called', () => {
//         spyOn(component.isVisibleChange, 'emit');

//         component.validateButtonClick();

//         expect(component.isVisible).toBeFalse();
//         expect(component.isVisibleChange.emit).toHaveBeenCalledWith(false);
//         expect(routerSpy.navigate).toHaveBeenCalledWith(['/loading']);
//     });
// });
