// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { ActivatedRoute } from '@angular/router';
// import { StatsPageComponent } from './stats-page.component';
// import { Avatar } from '@common/avatar';

// describe('StatsPageComponent', () => {
//     let component: StatsPageComponent;
//     let fixture: ComponentFixture<StatsPageComponent>;

//     beforeEach(async () => {
//         const activatedRouteMock = {
//             snapshot: {
//                 params: {},
//                 queryParams: {},
//             },
//         };
//         await TestBed.configureTestingModule({
//             imports: [StatsPageComponent],
//             providers: [{ provide: ActivatedRoute, useValue: activatedRouteMock }],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(StatsPageComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     it('should create the component', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should update isValid when onIsValidChange is called', () => {
//         component.onIsValidChange(true);
//         expect(component.isValid).toBeTrue();

//         component.onIsValidChange(false);
//         expect(component.isValid).toBeFalse();
//     });

//     it('should set showUsernameInput to true when validateStats is called and isValid is true', () => {
//         component.isValid = true;
//         component.validateStats();
//         expect(component.showUsernameInput).toBeTrue();
//     });

//     it('should not change showUsernameInput when validateStats is called and isValid is false', () => {
//         component.isValid = false;
//         component.validateStats();
//         expect(component.showUsernameInput).toBeFalse();
//     });

//     it('should update showUsernameInput when onUsernameVisibilityChange is called', () => {
//         component.onUsernameVisibilityChange(true);
//         expect(component.showUsernameInput).toBeTrue();

//         component.onUsernameVisibilityChange(false);
//         expect(component.showUsernameInput).toBeFalse();
//     });

//     it('should update selectedAvatar when onAvatarSelected is called', () => {
//         const avatar: Avatar = component.avatars[0];
//         component.onAvatarSelected(avatar);
//         expect(component.selectedAvatar).toBe(avatar);
//     });
// });
