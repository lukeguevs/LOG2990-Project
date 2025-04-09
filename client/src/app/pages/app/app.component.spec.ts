import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from '@app/pages/app/app.component';
import { Router, NavigationEnd, Event, NavigationStart } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('AppComponent', () => {
    let component: AppComponent;
    let fixture: ComponentFixture<AppComponent>;
    let router: jasmine.SpyObj<Router>;
    let routerEvents: BehaviorSubject<Event>;

    beforeEach(async () => {
        routerEvents = new BehaviorSubject<Event>(new NavigationStart(0, ''));
        router = jasmine.createSpyObj('Router', [], {
            events: routerEvents.asObservable(),
            url: '/test',
        });

        await TestBed.configureTestingModule({
            imports: [AppComponent],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                {
                    provide: Router,
                    useValue: router,
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(AppComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the app', () => {
        expect(component).toBeTruthy();
    });

    it('should show header by default for non-excluded routes', () => {
        routerEvents.next(new NavigationEnd(1, '/test', '/test'));
        expect(component.showHeader).toBeTrue();
    });

    it('should hide header for excluded routes', () => {
        Object.defineProperty(router, 'url', { get: () => '/home' });
        routerEvents.next(new NavigationEnd(1, '/home', '/home'));
        expect(component.showHeader).toBeFalse();
    });

    it('should ignore non-NavigationEnd events', () => {
        const initialHeaderState = component.showHeader;
        routerEvents.next({ someOtherEvent: true } as unknown as Event);
        expect(component.showHeader).toBe(initialHeaderState);
    });

    it('should have correct excluded routes', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        expect((component as any).excludedRoutes).toContain('/home');
    });
});
