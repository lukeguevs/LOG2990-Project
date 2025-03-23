import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameChatComponent } from './game-chat.component';
import { ChatService } from '@app/services/chat/chat.service';
import { of } from 'rxjs';
import { Message } from '@common/interfaces';
import { ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MOCK_PLAYERS } from '@common/constants.spec';
import { provideHttpClient } from '@angular/common/http';

describe('GameChatComponent', () => {
    let component: GameChatComponent;
    let fixture: ComponentFixture<GameChatComponent>;
    let chatServiceMock: jasmine.SpyObj<ChatService>;

  beforeEach(() => {
    const chatServiceSpy = jasmine.createSpyObj('ChatService', ['getMessages', 'sendMessage', 'ngOnInit', 'ngOnDestroy']);
    chatServiceSpy.messages = of([]); 

    TestBed.configureTestingModule({
      imports: [FormsModule, GameChatComponent],
        providers: [
        provideHttpClient(),
        { provide: ChatService, useValue: chatServiceSpy },
      ],
    });

    fixture = TestBed.createComponent(GameChatComponent);
    component = fixture.componentInstance;
    chatServiceMock = TestBed.inject(ChatService) as jasmine.SpyObj<ChatService>;

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call getMessages and scrollToBottom on initialization', () => {
      const scrollToBottomSpy = spyOn(component, 'scrollToBottom');
      const getMessagesSpy = spyOn(chatServiceMock, 'getMessages');

      component.ngOnInit();
      expect(getMessagesSpy).toHaveBeenCalled();
      expect(scrollToBottomSpy).toHaveBeenCalled();
    });
  });

  describe('sendMessage', () => {
    it('should send message and clear input if message is not empty', () => {
      const sendMessageSpy = spyOn(chatServiceMock, 'sendMessage');
      component.messageText = 'Hello World';
      component.sendMessage(component.messageText);

      expect(sendMessageSpy).toHaveBeenCalledWith('Hello World');
      expect(component.messageText).toBe('');
    });

    it('should not send message if message is empty', () => {
      const sendMessageSpy = spyOn(chatServiceMock, 'sendMessage');
      component.messageText = '';
      component.sendMessage(component.messageText);

      expect(sendMessageSpy).not.toHaveBeenCalled();
    });
  });

  describe('messagesListener', () => {
    it('should update messages when new messages arrive', () => {
      const mockMessages: Message[] = [{ message: 'Test message', date: '12:00', player: MOCK_PLAYERS[0]}];
      Object.defineProperty(ChatService, 'messages', {
        get: () => of(mockMessages),
      });
      component.messagesListener();
        component['_messagesSubscription'].add(() => {});

      fixture.detectChanges();
      expect(component.messages).toEqual(mockMessages);
    });
  });

  describe('scrollToBottom', () => {
    it('should scroll to the bottom if messagesContainer is defined', () => {
      const containerMock = { nativeElement: { scrollTop: 0, scrollHeight: 100 } };
      component['messagesContainer'] = new ElementRef(containerMock);

      const setTimeoutSpy = spyOn(window, 'setTimeout');
      component.scrollToBottom();

      expect(setTimeoutSpy).toHaveBeenCalled();
      setTimeoutSpy.calls.mostRecent().args[0]();
      expect(containerMock.nativeElement.scrollTop).toBe(containerMock.nativeElement.scrollHeight);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from messages on destroy', () => {
      const unsubscribeSpy = spyOn(component['_messagesSubscription'], 'unsubscribe');
      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
