import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { ChatService } from '@app/services/chat/chat.service';
import { Message } from '@common/interfaces';
import { of } from 'rxjs';
import { ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SocketService } from '@app/services/socket/socket.service';
import { PlayerService } from '@app/services/player/player.service';
import { MOCK_PLAYERS } from '@common/constants.spec';
import { ChatEvents } from '@common/gateway-events';

describe('GameChatComponent', () => {
  let component: GameChatComponent;
  let fixture: ComponentFixture<GameChatComponent>;
  let chatServiceMock: jasmine.SpyObj<ChatService>;
  let socketServiceMock: jasmine.SpyObj<SocketService>;
  let playerServiceMock: jasmine.SpyObj<PlayerService>;
  let messagesContainerMock: jasmine.SpyObj<ElementRef>;

  beforeEach(() => {
    socketServiceMock = jasmine.createSpyObj('SocketService', ['sendMessage', 'on', 'off']);
    playerServiceMock = jasmine.createSpyObj('PlayerService', ['player', 'roomId']);
    playerServiceMock.roomId = 'test-room';
      playerServiceMock.player = MOCK_PLAYERS[0];

    chatServiceMock = jasmine.createSpyObj('ChatService', ['ngOnInit', 'ngOnDestroy', 'getMessages', 'sendMessage', 'messages']);
    chatServiceMock.messages = of([]);
    chatServiceMock.getMessages.and.callFake(() => {
      socketServiceMock.sendMessage(ChatEvents.RetrieveMessages, playerServiceMock.roomId);
    });

    messagesContainerMock = jasmine.createSpyObj('ElementRef', ['nativeElement']);

    TestBed.configureTestingModule({
      declarations: [GameChatComponent],
      imports: [FormsModule],
      providers: [
        { provide: ChatService, useValue: chatServiceMock },
        { provide: SocketService, useValue: socketServiceMock },
        { provide: PlayerService, useValue: playerServiceMock }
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
    chatServiceMock.messages = of(mockMessages);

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
    spyOn(chatServiceMock, 'ngOnDestroy');
    component.ngOnDestroy();
    expect(chatServiceMock.ngOnDestroy).toHaveBeenCalled();
  });

  it('should handle receiving a new message via socketService', () => {
    const newMessage: Message = { message: 'Hello', player: MOCK_PLAYERS[0], date: new Date().toISOString() };
    spyOn(chatServiceMock, 'setupListeners').and.callThrough();
    chatServiceMock.setupListeners();
    
    socketServiceMock.on.calls.argsFor(1)[1](newMessage); 

    component.messages.subscribe(messages => {
      expect(messages.length).toBe(1);
      expect(messages[0].text).toBe('New message');
    });
  });
});
