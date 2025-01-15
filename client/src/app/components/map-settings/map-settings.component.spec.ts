import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapSettingsComponent } from '@app/components/map-settings/map-settings.component';

describe('MapSettingsComponent', () => {
    let component: MapSettingsComponent;
    let fixture: ComponentFixture<MapSettingsComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MapSettingsComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(MapSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
