import { TimerService } from '@app/services/time/time.service';
import { TURN_TIME } from '@common/constants';
import { TimerEvents } from '@common/gateway-events';
import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { SocketPayload, TimerPayload } from '@common/interfaces';

@WebSocketGateway({ cors: true })
export class TimerGateway {
    @WebSocketServer()
    server: Server;

    constructor(private timerService: TimerService) {}

    @SubscribeMessage(TimerEvents.StartTimer)
    handleStartTimer(client: Socket, data: TimerPayload) {
        this.timerService.startTimer(data.roomId, data.startValue ?? TURN_TIME, this.server);
    }

    @SubscribeMessage(TimerEvents.StopTimer)
    handleStopTimer(client: Socket, data: SocketPayload) {
        this.timerService.stopTimer(data.roomId);
    }
}
