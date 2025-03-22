import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameChatComponent } from './game-chat.component';
import { ChatService } from '@app/services/chat/chat.service';
import { Message } from '@common/interfaces';
import { of } from 'rxjs';
import { ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MOCK_PLAYERS } from '@common/constants.spec';

describe('GameChatComponent', () => {
  let component: GameChatComponent;
  let fixture: ComponentFixture<GameChatComponent>;
  let chatServiceMock: jasmine.SpyObj<ChatService>;
  let messagesContainerMock: jasmine.SpyObj<ElementRef>;

  beforeEach(() => {
    chatServiceMock = jasmine.createSpyObj('ChatService', ['ngOnInit', 'ngOnDestroy', 'getMessages', 'sendMessage', 'messages']);
    messagesContainerMock = jasmine.createSpyObj('ElementRef', ['nativeElement']);

    TestBed.configureTestingModule({
      declarations: [GameChatComponent],
      imports: [FormsModule],
      providers: [
        { provide: ChatService, useValue: chatServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(GameChatComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call chatService.ngOnInit and getMessages on ngOnInit', () => {
    spyOn(component, 'scrollToBottom');
    component.ngOnInit();
    expect(chatServiceMock.ngOnInit).toHaveBeenCalled();
    expect(chatServiceMock.getMessages).toHaveBeenCalled();
    expect(component.scrollToBottom).toHaveBeenCalled();
  });

  it('should subscribe to chatService.messages and update messages', () => {
    const mockMessages: Message[] = [{ message: 'Hello', player: MOCK_PLAYERS[0], date: new Date().toISOString() }];
    
    component.ngOnInit();
    expect(component.messages).toEqual(mockMessages);
  });

  it('should send a message and clear the input field', () => {
    const messageText = 'Hello!';
    spyOn(chatServiceMock, 'sendMessage');
    spyOn(component, 'scrollToBottom');

    component.sendMessage(messageText);

    expect(chatServiceMock.sendMessage).toHaveBeenCalledWith(messageText);
    expect(component.messageText).toBe('');
    expect(component.scrollToBottom).toHaveBeenCalled();
  });

  it('should not send an empty message', () => {
    const messageText = '';
    spyOn(chatServiceMock, 'sendMessage');

    component.sendMessage(messageText);

    expect(chatServiceMock.sendMessage).not.toHaveBeenCalled();
  });

  it('should scroll to the bottom when scrollToBottom is called', () => {
    const nativeElementMock = { scrollTop: 0, scrollHeight: 100 } as HTMLElement;
    messagesContainerMock.nativeElement = nativeElementMock;
    component['messagesContainer'] = messagesContainerMock;

    component.scrollToBottom();

    setTimeout(() => {
      expect(messagesContainerMock.nativeElement.scrollTop).toBe(messagesContainerMock.nativeElement.scrollHeight);
    }, 1);
  });

  it('should unsubscribe on ngOnDestroy', () => {
    spyOn(component['_messagesSubscription'], 'unsubscribe');
    component.ngOnDestroy();
    expect(component['_messagesSubscription'].unsubscribe).toHaveBeenCalled();
  });
});
