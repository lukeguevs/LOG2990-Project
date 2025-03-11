import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CombatComponentComponent } from './combat-component.component';

describe('CombatComponentComponent', () => {
  let component: CombatComponentComponent;
  let fixture: ComponentFixture<CombatComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CombatComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CombatComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
