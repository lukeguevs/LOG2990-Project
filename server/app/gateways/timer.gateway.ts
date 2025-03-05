import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { TimerService } from '@app/services/time/time.service';
import { GameRoomEvents } from '@common/gateway-events';


@WebSocketGateway({ cors: true }) 
export class TimerGateway {
  @WebSocketServer()
  server: Server;

  constructor(private timerService: TimerService) {}

  afterInit(server: Server) {
    this.timerService.setServer(server); 
  }

  @SubscribeMessage(GameRoomEvents.StartTimer)
  handleStartTimer(data: { roomId: string; startValue?: number }) {
    this.timerService.startTimer(data.roomId, data.startValue ?? 30);
  }

  @SubscribeMessage(GameRoomEvents.StopTimer)
  handleStopTimer(data: { roomId: string }) {
    this.timerService.stopTimer(data.roomId);
  }

}
