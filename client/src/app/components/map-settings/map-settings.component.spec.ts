import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MapSettingsComponent } from './map-settings.component';

describe('MapSettingsComponent', () => {
    let component: MapSettingsComponent;
    let fixture: ComponentFixture<MapSettingsComponent>;
    let routerSpy: jasmine.SpyObj<Router>;

    beforeEach(async () => {
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [MapSettingsComponent, FormsModule],
            providers: [{ provide: Router, useValue: routerSpy }],
        }).compileComponents();

        fixture = TestBed.createComponent(MapSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
        expect(component.gameMode).toBe('classique');
        expect(component.mapSize).toBe(10);
    });

    it('should store settings in sessionStorage and navigate on submit', async () => {
        spyOn(sessionStorage, 'setItem');
        component.gameMode = 'advanced';
        component.mapSize = 15;

        await component.onSubmit();

        expect(sessionStorage.setItem).toHaveBeenCalledWith('size', '15');
        expect(sessionStorage.setItem).toHaveBeenCalledWith('mode', 'advanced');
        expect(routerSpy.navigate).toHaveBeenCalledWith(['map-editor']);
    });

    it('should navigate to map-editor after submit', async () => {
        await component.onSubmit();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['map-editor']);
    });
});
