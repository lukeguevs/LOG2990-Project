import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WinnerAnnouncementComponent } from './winner-announcement-popup.component';

describe('WinnerAnnouncementPopupComponent', () => {
  let component: WinnerAnnouncementComponent;
  let fixture: ComponentFixture<WinnerAnnouncementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WinnerAnnouncementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WinnerAnnouncementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
