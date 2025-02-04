import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CharacterSelectionPageComponent } from './character-selection-page.component';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

describe('CharacterSelectionPageComponent', () => {
    let component: CharacterSelectionPageComponent;
    let fixture: ComponentFixture<CharacterSelectionPageComponent>;
    let activatedRouteSpy: jasmine.SpyObj<ActivatedRoute>;
    
    beforeEach(async () => {
        activatedRouteSpy = jasmine.createSpyObj('ActivatedRoute', [], {
            snapshot: { paramMap: { get: () => '1' } },
            paramMap: of({ get: (key: string) => (key === 'id' ? '1' : null) }),
        });
    
        await TestBed.configureTestingModule({
            imports: [CharacterSelectionPageComponent], 
            providers: [{ provide: ActivatedRoute, useValue: activatedRouteSpy }],
        }).compileComponents();
    
        fixture = TestBed.createComponent(CharacterSelectionPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });
    

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
