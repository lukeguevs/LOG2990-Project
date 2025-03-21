import { Injectable, OnDestroy } from "@angular/core";
import { ChatEvents } from "@common/gateway-events";
import { Message, MessagePayload } from "@common/interfaces";
import { BehaviorSubject } from "rxjs";
import { PlayerService } from "../player/player.service";
import { SocketService } from "../socket/socket.service";


@Injectable({
    providedIn: 'root',
})
export class ChatService implements OnDestroy{

    private _messages: BehaviorSubject<Message[]>;

    constructor(
        private socketService: SocketService, 
        private playerService: PlayerService
    ) {}
    
    get messages() {
        return this._messages;
    }

    getMessages() {
        this.socketService.sendMessage(ChatEvents.RetrieveMessages, this.playerService.roomId);
    }

    sendMessage(text: string) {
        const payload: MessagePayload = {
            message: {
                message: text,
                date: new Date(),
                player: this.playerService.player
            },
            roomId: this.playerService.roomId
        }
        this.socketService.sendMessage(ChatEvents.SendMessage, payload)
    }

    ngOnDestroy(): void {
        this.socketService.off(ChatEvents.GetMessages);
        this.socketService.off(ChatEvents.SendMessage);
    }

    setupListeners() {
        this.socketService.on<{messages: Message[]}>(ChatEvents.GetMessages, (data) => {
            this._messages.next(data.messages);
        });
    
        this.socketService.on<MessagePayload>(ChatEvents.ReceiveMessage, (data) => {
            this._messages.next([...this.messages.value, data.message]);
        });
    }
}