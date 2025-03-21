import { Injectable } from "@nestjs/common";
import { GameRoomService } from "../game-room/game-room.service";



@Injectable()
export class ChatService {

    constructor(private gameRoomService: GameRoomService) {}
    
    


}