import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MainPageComponent } from './main-page.component';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';

describe('MainPageComponent', () => {
    let component: MainPageComponent;
    let fixture: ComponentFixture<MainPageComponent>;
    let mockAudio: {
        play: jasmine.Spy;
        pause: jasmine.Spy;
        loop: boolean;
    };

    beforeEach(async () => {
        mockAudio = {
            play: jasmine.createSpy('play').and.callFake(async () => Promise.resolve()),
            pause: jasmine.createSpy('pause'),
            loop: false,
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        spyOn(window, 'Audio').and.returnValue(mockAudio as any);

        await TestBed.configureTestingModule({
            imports: [MainPageComponent],
            providers: [provideRouter([])],
        }).compileComponents();

        fixture = TestBed.createComponent(MainPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should have three buttons with correct routes', () => {
        const buttons = fixture.debugElement.queryAll(By.css('button.mainPageButton'));
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        expect(buttons.length).toBe(3);

        expect(buttons[0].attributes['ng-reflect-router-link']).toBe('/join');
        expect(buttons[0].nativeElement.textContent).toContain('Joindre une partie');

        expect(buttons[1].attributes['ng-reflect-router-link']).toBe('/game-creation');
        expect(buttons[1].nativeElement.textContent).toContain('Créer une partie');

        expect(buttons[2].attributes['ng-reflect-router-link']).toBe('/admin');
        expect(buttons[2].nativeElement.textContent).toContain('Administrer les jeux');
    });
    it('should play music and remove click listener when triggered', fakeAsync(() => {
        mockAudio.play.and.returnValue(Promise.reject('Autoplay blocked'));

        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        let clickHandler: (this: Window, ev: MouseEvent) => unknown = null!;
        spyOn(window, 'addEventListener').and.callFake((type: string, listener: EventListenerOrEventListenerObject) => {
            if (type === 'click' && typeof listener === 'function') {
                clickHandler = listener;
            }
        });

        const removeSpy = spyOn(window, 'removeEventListener');

        component.ngOnInit();
        tick();

        const clickEvent = new MouseEvent('click');
        clickHandler.call(window, clickEvent);

        expect(mockAudio.play).toHaveBeenCalled();
        expect(removeSpy).toHaveBeenCalledWith('click', clickHandler);
    }));
});
