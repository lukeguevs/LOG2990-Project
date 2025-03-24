import { Injectable, OnDestroy, OnInit } from "@angular/core";
import { CombatUpdate, DebugResponse, GameDisconnect, Log, Player, ToggleDoor, TurnUpdate } from "@common/interfaces";
import { BehaviorSubject, Observable } from "rxjs";
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents, DebugEvents } from "@common/gateway-events";
import { newDate } from "@common/shared-utils";
import { CombatResults } from "@common/enums";



@Injectable({
    providedIn: 'root',
})
export class LogService implements OnInit, OnDestroy{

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
        let newLog: Log | undefined = undefined;
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatUpdate, (data) => {
            this.handleCombatUpdate(data);
        });
        
        this.socketService.on<TurnUpdate>(ActiveGameEvents.NextTurn, (data) => {
            newLog = this.createNewLog(`C'est le tour de ${data.player}.`, data.player);
            this._logs.next([...this._logs.value, newLog]);

        });
        
        this.socketService.on<GameDisconnect>(ActiveGameEvents.PlayerDisconnect, (data) => {
            const quittingPlayer = this._remainingPlayers.value.find(player => player.id === data.playerId) as Player;
            newLog = this.createNewLog(`${quittingPlayer.name} s'est déconnecté.`, quittingPlayer);
            this._remainingPlayers.next(data.remainingPlayers as Player[]);
            this._logs.next([...this._logs.value, newLog]);

        });
        
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatInitiated, (data) => {
            const player1 = data.gameState?.players[0]; const player2 = data.gameState?.players[1];
            newLog = this.createNewLog(`Combat débuté entre ${player1} et ${player2}`, player1, player2);
            this._logs.next([...this._logs.value, newLog]);

        });
        
        this.socketService.on<ToggleDoor>(ActiveGameEvents.DoorUpdate, (data) => {
            newLog = this.createNewLog(`Porte ${data.isOpened ? 'ouverte' : 'fermée'} par ${data.player}`, data.player);
            this._logs.next([...this._logs.value, newLog]);

        });
        this.socketService.on<DebugResponse>(DebugEvents.ToggleDebug, (response) => {
            newLog = this.createNewLog(`Mode débug ${response.isDebug ? 'activé' : 'désactivé'}.`);
            this._logs.next([...this._logs.value, newLog]);
        });
    }

    private handleCombatUpdate(combat: CombatUpdate): void {
        const attacker = combat.gameState?.combat?.attacker;
        const defender = combat.gameState?.combat?.defender;
        const players = combat.gameState?.players ?? [];
        const logs: Log[] = [...this._logs.value];
    
        const addLog = (message: string, player1?: Player, player2?: Player) => {
            logs.push(this.createNewLog(message, player1, player2));
        };
    
        switch (combat.message) {
            case CombatResults.ATTACK_DEFEATED: {
                const [winner, loser] = players as [Player, Player];
                addLog(`Fin du combat. ${winner.name} a gagné. ${loser.name} a perdu.`, winner, loser);
    
                if ((winner.victories as number) >= 3) {
                    const names = this._remainingPlayers.value.map(player => player.name).join(", ");
                    addLog(`Fin de la partie. Merci à ${names} d'avoir participé à la partie !`);
                }
                break;
            }
    
            case CombatResults.ATTACK_NOT_DEFEATED: {
                addLog(`${attacker} a attaqué ${defender}!`, players[0], players[1]);
                addLog(`${attacker} a roulé un ${combat.diceAttack}, ${defender} a roulé ${combat.diceDefense}`, players[0], players[1]);
                break;
            }
    
            case CombatResults.ESCAPE_SUCCEEDED:
                addLog(`${attacker} tente de fuir ${defender}!`, players[0], players[1]);
                addLog(`${attacker} a fui ${defender}!`, players[0], players[1]);
                break;
    
            case CombatResults.ESCAPE_FAILED:
                addLog(`${attacker} tente de fuir ${defender}!`, players[0], players[1]);
                addLog(`${attacker} n'a pas pu fuir ${defender}!`, players[0], players[1]);
                break;
        }
    
        this._logs.next(logs);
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