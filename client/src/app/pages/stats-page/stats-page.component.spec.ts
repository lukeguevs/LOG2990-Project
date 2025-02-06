import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BASE_STATS, StatsPageComponent, UPGRADED_STATS } from './stats-page.component';

describe('StatsPageComponent', () => {
    let component: StatsPageComponent;
    let fixture: ComponentFixture<StatsPageComponent>;
    let router: Router;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [StatsPageComponent],
            providers: [provideRouter([])],
        }).compileComponents();

        fixture = TestBed.createComponent(StatsPageComponent);
        component = fixture.componentInstance;
        router = TestBed.inject(Router);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with base stats', () => {
        expect(component.life).toBe(BASE_STATS);
        expect(component.speed).toBe(BASE_STATS);
        expect(component.attack).toBe(BASE_STATS);
        expect(component.defense).toBe(BASE_STATS);
    });

    it('should return correct dice face image path', () => {
        expect(component.getDiceFace(1)).toBe('assets/dice_faces/dice1.png');
    });

    it('should validate stats correctly', () => {
        component.life = UPGRADED_STATS;
        component.attack = UPGRADED_STATS;
        expect(component.canValidate()).toBeTrue();
    });

    it('should not validate stats if conditions are not met', () => {
        component.life = UPGRADED_STATS;
        component.attack = BASE_STATS;
        expect(component.canValidate()).toBeFalse();
    });

    it('should disable the validate button when stats are invalid', () => {
        component.life = BASE_STATS;
        component.speed = BASE_STATS;
        component.attack = BASE_STATS;
        component.defense = BASE_STATS;
        fixture.detectChanges();
        const button = fixture.nativeElement.querySelector('.validate-btn');
        expect(button.disabled).toBeTrue();
    });

    it('should enable the validate button when stats are valid', () => {
        component.life = UPGRADED_STATS;
        component.attack = UPGRADED_STATS;
        component.isValid = true;
        fixture.detectChanges();
        const button = fixture.nativeElement.querySelector('.validate-btn');
        expect(button.disabled).toBeFalse();
    });

    it('should navigate to /loading on successful validation', () => {
        spyOn(router, 'navigate');
        component.life = UPGRADED_STATS;
        component.attack = UPGRADED_STATS;
        component.isValid = true;
        component.validateStats();
        expect(router.navigate).toHaveBeenCalledWith(['/loading']);
    });

    it('should toggle life and reset speed if life reaches max', () => {
        component.toggleStatLS('life');
        expect(component.life).toBe(UPGRADED_STATS);
        expect(component.speed).toBe(BASE_STATS);
    });

    it('should toggle speed and reset life if speed reaches max', () => {
        component.toggleStatLS('speed');
        expect(component.speed).toBe(UPGRADED_STATS);
        expect(component.life).toBe(BASE_STATS);
    });

    it('should toggle attack and reset defense if attack reaches max', () => {
        component.toggleStatAD('attack');
        expect(component.attack).toBe(UPGRADED_STATS);
        expect(component.defense).toBe(BASE_STATS);
    });

    it('should toggle defense and reset attack if defense reaches max', () => {
        component.toggleStatAD('defense');
        expect(component.defense).toBe(UPGRADED_STATS);
        expect(component.attack).toBe(BASE_STATS);
    });
});
