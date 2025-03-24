import { Injectable, OnDestroy, OnInit } from "@angular/core";
import { CombatUpdate, GameDisconnect, Log, Player, ToggleDoor, TurnUpdate } from "@common/interfaces";
import { BehaviorSubject, Observable } from "rxjs";
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents } from "@common/gateway-events";
import { newDate } from "@common/shared-utils";



@Injectable({
    providedIn: 'root',
})
export class ChatService implements OnInit, OnDestroy{

    private _logs = new BehaviorSubject<Log[]>([]);
    private _remainingPlayers = new BehaviorSubject<Player[]>([]);

    constructor(
        private socketService: SocketService, 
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
        this.socketService.off(ActiveGameEvents.CombatInitiated);
        this.socketService.off(ActiveGameEvents.DoorUpdate);
    }
    
    setupListeners() {
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            this.handleCombatUpdate(data);
        });
        
        this.socketService.on<TurnUpdate>(ActiveGameEvents.NextTurn, (data) => {
            const newLog = this.createNewLog(`C'est le tour de ${data.player}`, data.player);
            this._logs.next([...this._logs.value, newLog]);
        });
        
        this.socketService.on<GameDisconnect>(ActiveGameEvents.PlayerDisconnect, (data) => {
            const quittingPlayer = this._remainingPlayers.value.find(player => player.id === data.playerId);
            const newLog = this.createNewLog(`${(quittingPlayer as Player).name} s'est déconnecté`, quittingPlayer);
            this._remainingPlayers.next(data.remainingPlayers as Player[]);
            this._logs.next([...this._logs.value, newLog]);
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

    private handleCombatUpdate(combat: CombatUpdate) {
        let newLog: Log;

        if (combat.gameState?.combat === undefined) newLog = this.createNewLog(`Fin de partie, 
            les joueurs restants sont: `);


    }


    private createNewLog(message: string, player1: Player | undefined = undefined, player2: Player | undefined = undefined) : Log {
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