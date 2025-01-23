import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DescriptionComponent } from './description.component';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

describe('DescriptionComponent', () => {
    let component: DescriptionComponent;
    let fixture: ComponentFixture<DescriptionComponent>;
    let routerSpy: jasmine.SpyObj<Router>;

    beforeEach(async () => {
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [DescriptionComponent, FormsModule],
            providers: [{ provide: Router, useValue: routerSpy }],
        }).compileComponents();

        fixture = TestBed.createComponent(DescriptionComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with empty values', () => {
        expect(component.name).toBe('');
        expect(component.description).toBe('');
        expect(component.id).toBe('');
        expect(component.grid).toEqual([]);
        expect(component.image).toBe('');
    });

    it('should reset input styles when reset is called', () => {
        const mockInput = document.createElement('input');
        const mockEvent = {
            target: mockInput,
        } as unknown as Event;

        component.reset(mockEvent);

        expect(mockInput.style.color).toBe('black');
        expect(mockInput.style.border).toBe('5pt solid black');
    });

    it('should navigate to home when name and description are provided', async () => {
        component.name = 'Test Name';
        component.description = 'Test Description';

        spyOn(sessionStorage, 'getItem').and.returnValue(JSON.stringify([[]]));
        spyOn(sessionStorage, 'clear');

        await component.onSubmit();

        expect(routerSpy.navigate).toHaveBeenCalledWith(['/admin']);
        expect(sessionStorage.clear).toHaveBeenCalled();
    });

    it('should set error styles when name is missing', async () => {
        component.description = 'Test Description';
        const nameMock = document.createElement('input');

        spyOn(document, 'getElementById').and.callFake((id: string) => {
            if (id === 'name') return nameMock;
            return null;
        });

        await component.onSubmit();

        expect(nameMock.style.color).toBe('red');
        expect(nameMock.style.border).toBe('5pt solid red');
    });

    it('should set error styles when description is missing', async () => {
        component.name = 'Test Name';
        const descriptionMock = document.createElement('textarea');

        spyOn(document, 'getElementById').and.callFake((id: string) => {
            if (id === 'description') return descriptionMock;
            return null;
        });

        await component.onSubmit();

        expect(descriptionMock.style.color).toBe('red');
        expect(descriptionMock.style.border).toBe('5pt solid red');
    });

    it('should not navigate when sessionStorage is empty', async () => {
        component.name = 'Test Name';
        component.description = 'Test Description';

        spyOn(sessionStorage, 'getItem').and.returnValue(null);

        await component.onSubmit();

        expect(routerSpy.navigate).not.toHaveBeenCalled();
    });
});
