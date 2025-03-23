import { Injectable, OnDestroy, OnInit } from "@angular/core";
import { CombatUpdate, GameDisconnect, Log, Player, ToggleDoor, TurnUpdate } from "@common/interfaces";
import { BehaviorSubject, Observable } from "rxjs";
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents } from "@common/gateway-events";
import { newDate } from "@common/shared-utils";



@Injectable({
    providedIn: 'root',
})
export class ChatService implements OnInit, OnDestroy{

    private _logs = new BehaviorSubject<Log[]>([]);

    constructor(
        private socketService: SocketService, 
        private playerService: PlayerService,
    ) {}

    get logs(): Observable<Log[]>{
        return this._logs.asObservable();
    }

    ngOnInit() {
        this.setupListeners();
    }

    
    ngOnDestroy(): void {
        this.socketService.off(ActiveGameEvents.CombatUpdate);
        this.socketService.off(ActiveGameEvents.NextTurn);
        this.socketService.off(ActiveGameEvents.PlayerDisconnect);
    }
    
    setupListeners() {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            const newLog = this.createNewLog(`Action faite par ${data.gameState?.players[0]}`, data.gameState?.players[0]);
            newLog.isCombat = true;
            this._logs.next([...this._logs.value, newLog]);
        });
        
        this.socketService.on<TurnUpdate>(ActiveGameEvents.NextTurn, (data) => {
            const newLog = this.createNewLog(`C'est le tour de ${data.player}`, data.player);
            this._logs.next([...this._logs.value, newLog]);
        });
        
        this.socketService.on<GameDisconnect>(ActiveGameEvents.PlayerDisconnect, (data) => {
            this.playerService.getPlayers().subscribe((players) => {
                const disconnectedPlayer = players.find(player => player.id === data.playerId);
                if (disconnectedPlayer) {
                    const newLog = this.createNewLog(`${disconnectedPlayer} s'est déconnecté.`, disconnectedPlayer);
                    this._logs.next([...this._logs.value, newLog]);
                }
            });
        });
        
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatInitiated, (data) => {
            const player1 = data.gameState?.players[0]; const player2 = data.gameState?.players[1];
            const newLog = this.createNewLog(`Combat débuté entre ${player1} et ${player2}`, player1, player2);
            this._logs.next([...this._logs.value, newLog]);
        });
        
        this.socketService.on<ToggleDoor>(ActiveGameEvents.DoorUpdate, (data) => {
            let newLog: Log;
            if (data.isOpened) newLog = this.createNewLog(`Porte ouverte par ${data.player}`, data.player);
            else newLog = this.createNewLog(`Porte fermée par ${data.player}`, data.player);
            this._logs.next([...this._logs.value, newLog]);
        });

    }
    private createNewLog(message: string, player1: Player | undefined, player2: Player | undefined = undefined) : Log {
        return {
            message: {
                player: player1 as Player,
                date: newDate(),
                message: message
            },
            defendingPlayer: player2,
        }
    }
}