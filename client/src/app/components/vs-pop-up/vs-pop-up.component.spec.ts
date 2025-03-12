import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VsPopUpComponent } from './vs-pop-up.component';

describe('VsPopUpComponent', () => {
    let component: VsPopUpComponent;
    let fixture: ComponentFixture<VsPopUpComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [VsPopUpComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(VsPopUpComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
