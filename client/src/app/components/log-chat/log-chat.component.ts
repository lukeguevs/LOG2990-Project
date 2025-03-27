import { Component, OnDestroy, OnInit } from '@angular/core';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { LogService } from '@app/services/logs/log.service';
import { Log } from '@common/interfaces';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-log-chat',
    imports: [GameChatComponent],
    templateUrl: './log-chat.component.html',
    styleUrl: './log-chat.component.scss',
    standalone: true,
})
export class LogChatComponent implements OnInit, OnDestroy {
    areLogsChosen: boolean = false;
    areLogsFiltered: boolean = false;

    logs: Log[] = [];

    private logSubscription = new Subscription();

    constructor(private logService: LogService) {}

    ngOnInit(): void {
        this.logService.setupListeners();
        this.setupLogListener();
    }

    ngOnDestroy() {
        this.logs = [];
        this.logService.ngOnDestroy();
        this.logSubscription.unsubscribe();
    }

    seeChat() {
        this.areLogsChosen = false;
    }

    seeLogs() {
        this.areLogsChosen = true;
    }

    filterLogs() {
        this.logService.filterLogs();
        this.areLogsFiltered = !this.areLogsFiltered;
    }

    private setupLogListener() {
        this.logSubscription = this.logService.logs.subscribe((logs) => {
            this.logs = logs;
        });
    }
}
