import { Component, OnDestroy, OnInit } from '@angular/core';
import { GameChatComponent } from '../game-chat/game-chat.component';
import { LogService } from '@app/services/logs/log.service';
import { Log } from '@common/interfaces';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-log-chat',
  imports: [GameChatComponent],
  templateUrl: './log-chat.component.html',
  styleUrl: './log-chat.component.scss',
  standalone: true
})
export class LogChatComponent implements OnInit, OnDestroy{

  areLogsChosen: boolean = false;

  logs: Log[] = [];

  private logSubscription = new Subscription();

  constructor(private logService: LogService) {}

  ngOnInit(): void {
    this.setupLogListener();
    this.logService.ngOnInit();
  }

  ngOnDestroy() {
    this.logService.ngOnDestroy();
    this.logSubscription.unsubscribe();
  }

  toggleLogs() {
    this.areLogsChosen = this.areLogsChosen ? false : true;
  }

  private setupLogListener() {
    this.logSubscription = this.logService.logs.subscribe((logs) => {
      this.logs = logs;
    })
  }

}
