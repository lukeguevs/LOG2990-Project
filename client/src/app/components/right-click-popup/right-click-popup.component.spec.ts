import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RightClickPopupComponent } from './right-click-popup.component';

describe('RightClickPopupComponent', () => {
  let component: RightClickPopupComponent;
  let fixture: ComponentFixture<RightClickPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RightClickPopupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RightClickPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
