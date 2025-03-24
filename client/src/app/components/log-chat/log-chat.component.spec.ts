import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogChatComponent } from './log-chat.component';

describe('LogChatComponent', () => {
  let component: LogChatComponent;
  let fixture: ComponentFixture<LogChatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogChatComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogChatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
