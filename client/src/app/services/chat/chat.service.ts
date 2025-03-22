import { Injectable, OnDestroy, OnInit } from "@angular/core";
import { ChatEvents } from "@common/gateway-events";
import { Message, MessagePayload } from "@common/interfaces";
import { BehaviorSubject, Observable } from "rxjs";
import { PlayerService } from "../player/player.service";
import { SocketService } from "../socket/socket.service";


@Injectable({
    providedIn: 'root',
})
export class ChatService implements OnInit, OnDestroy{

    private _messages = new BehaviorSubject<Message[]>([]);

    constructor(
        private socketService: SocketService, 
        private playerService: PlayerService
    ) {}

    get messages(): Observable<Message[]>{
        return this._messages.asObservable();
    }

    ngOnInit() {
        this.setupListeners();
    }

    GiveMessages() {
        this.socketService.sendMessage(ChatEvents.RetrieveMessages, this.playerService.roomId);
    }

    sendMessage(text: string) {
        const payload: MessagePayload = {
            message: {
                message: text,
                date: new Date().toLocaleTimeString('en-GB', { hour12: false }),
                player: this.playerService.player
            },
            roomId: this.playerService.roomId
        }
        this.socketService.sendMessage(ChatEvents.SendMessage, payload)
    }

    ngOnDestroy(): void {
        this.socketService.off(ChatEvents.GiveMessages);
        this.socketService.off(ChatEvents.SendMessage);
        this.socketService.off(ChatEvents.RetrieveMessages);
        this.socketService.off(ChatEvents.ReceiveMessage);
    }

    setupListeners() {
        this.socketService.on<{ messages: Message[] }>(ChatEvents.GiveMessages, (data) => {
            console.log("gotMessages");
            this._messages.next(data.messages);
        });
    
        this.socketService.on<MessagePayload>(ChatEvents.ReceiveMessage, (data) => {
            console.log("HERE");
            this._messages.next([...this._messages.value, data.message]);
        });
    }
}