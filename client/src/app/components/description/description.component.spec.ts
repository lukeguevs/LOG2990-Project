import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DescriptionComponent } from './description.component';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Grid } from '@app/interfaces/gridTile';

describe('DescriptionComponent', () => {
    let component: DescriptionComponent;
    let fixture: ComponentFixture<DescriptionComponent>;
    let routerSpy: jasmine.SpyObj<Router>;

    beforeEach(async () => {
        const routerSpyObj = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [FormsModule, DescriptionComponent],
            providers: [{ provide: Router, useValue: routerSpyObj }],
        }).compileComponents();

        routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(DescriptionComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize gameObject from sessionStorage', () => {
        const mockGame: Grid = { name: 'Test Game', description: 'Test Description' } as Grid;
        spyOn(sessionStorage, 'getItem').and.returnValue(JSON.stringify(mockGame));
        component.ngOnInit();
        expect(component.gameObject).toEqual(mockGame);
    });

    it('should reset input styles', () => {
        const mockEvent = {
            target: document.createElement('input'),
        } as unknown as Event;
        component.reset(mockEvent);
        expect((mockEvent.target as HTMLElement).style.color).toBe('black');
        expect((mockEvent.target as HTMLElement).style.border).toBe('5pt solid black');
    });

    it('should navigate to admin and clear sessionStorage on valid submit', async () => {
        component.gameObject = { name: 'Test', description: 'Test Desc' } as Grid;
        spyOn(sessionStorage, 'clear');
        await component.onSubmit();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/admin']);
        expect(sessionStorage.clear).toHaveBeenCalled();
    });

    it('should highlight errors on invalid submit', async () => {
        component.gameObject = {} as Grid;
        const descriptionEl = document.createElement('textarea');
        const nameEl = document.createElement('input');
        descriptionEl.id = 'description';
        nameEl.id = 'name';
        document.body.appendChild(descriptionEl);
        document.body.appendChild(nameEl);

        await component.onSubmit();

        expect(descriptionEl.style.color).toBe('red');
        expect(descriptionEl.style.border).toBe('5pt solid red');
        expect(nameEl.style.color).toBe('red');
        expect(nameEl.style.border).toBe('5pt solid red');

        document.body.removeChild(descriptionEl);
        document.body.removeChild(nameEl);
    });
});
