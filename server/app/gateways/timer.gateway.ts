import { TimerService } from '@app/services/time/time.service';
import { GameRoomEvents } from '@common/gateway-events';
import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: true })
export class TimerGateway {
    @WebSocketServer()
    server: Server;

    constructor(private timerService: TimerService) {}

    @SubscribeMessage(GameRoomEvents.StartTimer)
    handleStartTimer(client: Socket, data: { roomId: string; startValue?: number }) {
        this.timerService.startTimer(data.roomId, data.startValue ?? 30, this.server);
    }

    @SubscribeMessage(GameRoomEvents.StopTimer)
    handleStopTimer(client: Socket, data: { roomId: string }) {
        this.timerService.stopTimer(data.roomId);
    }
}
