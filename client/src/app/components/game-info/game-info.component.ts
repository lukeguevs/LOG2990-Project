import { ActiveGameEvents } from '@common/gateway-events';

//import { ActiveGridComponent } from './../active-grid/active-grid.component';
import { CommonModule } from '@angular/common';
import { Component} from '@angular/core';
import { TurnService } from '@app/services/turn/turn-service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { Grid, GameDisconnect} from '@common/interfaces';
import { Subject, takeUntil } from 'rxjs';
import { DebugComponent } from '../debug/debug.component';


@Component({
    selector: 'app-game-info',
    imports: [CommonModule, DebugComponent],
    templateUrl: './game-info.component.html',
    styleUrls: ['./game-info.component.scss'],
    standalone: true,
})
export class GameInfoComponent {
    playerNameTurn: String | undefined;
    grid: Grid;
    private destroy$ = new Subject<void>();
    numberOfplayers: number=0;
    

    constructor(
        private turnService : TurnService,
        private activeGridService: ActiveGridService,
        private playerService: PlayerService,
        private socketService: SocketService
    ) {
    
    }

    ngOnInit(): void {
        this.activeGridService.gridSubject.pipe(takeUntil(this.destroy$)).subscribe((grid) => {
            if( grid) {
                this.grid = grid;
            }
            this.playerService.getPlayers().pipe(takeUntil(this.destroy$)).subscribe({
                next: (players) => {
                    this.numberOfplayers = players.length;
                }
            });

            this.socketService.on<GameDisconnect>(ActiveGameEvents.PlayerDisconnect, (data) => {
                this.numberOfplayers--;
            });

            this.turnService.getCurrentTurn().pipe(takeUntil(this.destroy$)).subscribe({
                next: (playerWithTurn) => {
                    if (playerWithTurn){
                        this.playerNameTurn = playerWithTurn.name;
                    }
                }
            });
        });
    }
    
    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }




}
