import { TimerService } from '@app/services/time/time.service';
import { TURN_TIME } from '@common/constants';
import { TimerEvents } from '@common/gateway-events';
import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: true })
export class TimerGateway {
    @WebSocketServer()
    server: Server;

    constructor(private timerService: TimerService) {}

    @SubscribeMessage(TimerEvents.StartTimer)
    handleStartTimer(client: Socket, data: { roomId: string; startValue?: number }) {
        this.timerService.startTimer(data.roomId, this.server, data.startValue ?? TURN_TIME);
    }

    @SubscribeMessage(TimerEvents.StopTimer)
    handleStopTimer(client: Socket, data: { roomId: string }) {
        this.timerService.stopTimer(data.roomId);
    }
}
