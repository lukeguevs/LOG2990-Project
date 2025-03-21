import { Component, OnDestroy, OnInit } from '@angular/core';
import { ChatService } from '@app/services/chat/chat.service';
import { Message } from '@common/interfaces';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-game-chat',
    imports: [],
    templateUrl: './game-chat.component.html',
    styleUrl: './game-chat.component.scss',
    standalone: true,
})
export class GameChatComponent implements OnInit, OnDestroy {

    private _messagesSubscription: Subscription;
    messages: Message[];

    constructor(private chatService: ChatService) {}

    ngOnInit(): void {
        this.messagesListener();
        this.chatService.getMessages();
    }

    ngOnDestroy(): void {
        this.chatService.ngOnDestroy();
        this._messagesSubscription.unsubscribe
    }

    messagesListener() {
        this._messagesSubscription = this.chatService.messages.subscribe((messages) => {
            this.messages = messages;
        });
    }

    sendMessage(text: string) {
        this.chatService.sendMessage(text);
    }

}
