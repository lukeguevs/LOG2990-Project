import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlayerNameSelectionComponent } from './player-name-selection.component';

describe('PlayerNameSelectionComponent', () => {
    let component: PlayerNameSelectionComponent;
    let fixture: ComponentFixture<PlayerNameSelectionComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PlayerNameSelectionComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayerNameSelectionComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
