import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapSettingsComponent } from '@app/components/map-settings/map-settings.component';
import { Router } from '@angular/router';
import { ElementRef } from '@angular/core';
import { GridGame } from '@app/classes/grid';

describe('MapSettingsComponent', () => {
    let component: MapSettingsComponent;
    let fixture: ComponentFixture<MapSettingsComponent>;
    let mockRouter: jasmine.SpyObj<Router>;

    beforeEach(async () => {
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [MapSettingsComponent],
            providers: [{ provide: Router, useValue: mockRouter }],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(MapSettingsComponent);
        component = fixture.componentInstance;

        component.gameNameInputRef = new ElementRef(document.createElement('input'));
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should navigate to the editor route with correct state on form submit', () => {
        component.gameName = 'TestGame';
        component.gameMode = 'classique';
        component.mapSize = 10;

        component.onSubmit();
        const grid = new GridGame(component.mapSize, component.gameName, component.gameMode);

        expect(mockRouter.navigate).toHaveBeenCalledWith(['/editor/TestGame'], {
            state: { grid },
        });
    });

    it('should highlight the input field in red when gameName is empty and onClick is called', () => {
        component.gameName = '';
        component.onClick();

        const inputStyle = component.gameNameInputRef.nativeElement.style;
        expect(inputStyle.border).toBe('5pt solid red');
        expect(inputStyle.color).toBe('red');
    });

    it('should reset input field styling when onFilling is called', () => {
        component.onFilling();

        const inputStyle = component.gameNameInputRef.nativeElement.style;
        expect(inputStyle.border).toBe('5pt solid black');
        expect(inputStyle.color).toBe('black');
    });
});
