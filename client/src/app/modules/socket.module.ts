import { NgModule } from '@angular/core';
import { SocketService } from '@app/services/socket.service';

@NgModule({
    providers: [SocketService],
})
export class SocketModule {}
