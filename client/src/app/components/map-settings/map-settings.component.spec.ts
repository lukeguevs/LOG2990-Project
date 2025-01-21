import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapSettingsComponent } from '@app/components/map-settings/map-settings.component';
import { Router } from '@angular/router';
// import { GridGame } from '@app/classes/grid';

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
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
    //
    // it('should navigate to the editor route with correct state on form submit', () => {
    //     component.gameMode = 'classique';
    //     component.mapSize = 10;
    //
    //     component.onSubmit();
    //     const grid = new GridGame(component.mapSize, '', component.gameMode);
    //
    //     expect(mockRouter.navigate).toHaveBeenCalledWith(['/maps-editor'], {
    //         state: { grid },
    //     });
    // });
});
