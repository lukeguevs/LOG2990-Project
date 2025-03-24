import { Injectable, OnDestroy } from "@angular/core";
import { CombatUpdate, DebugResponse, GameDisconnect, Log, Player, ToggleDoor, TurnUpdate } from "@common/interfaces";
import { BehaviorSubject, Observable, take } from "rxjs";
import { SocketService } from '@app/services/socket/socket.service';
import { ActiveGameEvents, DebugEvents } from "@common/gateway-events";
import { newDate } from "@common/shared-utils";
import { CombatResults } from "@common/enums";
import { PlayerService } from "../player/player.service";



@Injectable({
    providedIn: 'root',
})
export class LogService implements  OnDestroy{

    private _logs = new BehaviorSubject<Log[]>([]);
    private _remainingPlayers = new BehaviorSubject<Player[]>([]);
    private _hasCombatEnded: boolean = false;

    constructor(
        private socketService: SocketService,
        private playerService: PlayerService, 
    ) {
        this.playerService.getPlayers().pipe(take(1)).subscribe((players) => {
            this._remainingPlayers.next(players);
        });
        
    }

    get logs(): Observable<Log[]>{
        return this._logs.asObservable();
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
        
        this.socketService.on<TurnUpdate>(ActiveGameEvents.TurnUpdate, (data) => {
            newLog = this.createNewLog(`C'est le tour de ${data.player.name}.`, data.player);
            this._logs.next([...this._logs.value, newLog]);

        });
        
        this.socketService.on<GameDisconnect>(ActiveGameEvents.PlayerDisconnect, (data) => {
            const quittingPlayer = this._remainingPlayers.value.find(player => player.id === data.playerId) as Player;
            newLog = this.createNewLog(`${quittingPlayer.name} s'est déconnecté.`, quittingPlayer);
            this._remainingPlayers.next(data.remainingPlayers as Player[]);
            this._logs.next([...this._logs.value, newLog]);
        });
        
        this.socketService.on<CombatUpdate>(ActiveGameEvents.CombatInitiated, (data) => {
            this._hasCombatEnded = false;
            const player1 = data.gameState?.players[0]; const player2 = data.gameState?.players[1];
            newLog = this.createNewLog(`Combat débuté entre ${player1?.name} et ${player2?.name}`, player1, player2);
            this._logs.next([...this._logs.value, newLog]);

        });
        
        this.socketService.on<ToggleDoor>(ActiveGameEvents.DoorUpdate, (data) => {
            newLog = this.createNewLog(`Porte ${data.isOpened ? 'ouverte' : 'fermée'} par ${data.player?.name}`, data.player);
            this._logs.next([...this._logs.value, newLog]);

        });
        this.socketService.on<DebugResponse>(DebugEvents.ToggleDebug, (response) => {
            newLog = this.createNewLog(`Mode débug ${response.isDebug ? 'activé' : 'désactivé'}.`);
            this._logs.next([...this._logs.value, newLog]);
        });
    }

    private handleCombatUpdate(combat: CombatUpdate): void {
        const attacker = combat.gameState?.players.find(player => combat.gameState?.combat?.attacker === player.id) as Player;
        const defender = combat.gameState?.players.find(player => combat.gameState?.combat?.defender === player.id) as Player;
        const players = combat.gameState?.players ?? [];
        const logs: Log[] = [...this._logs.value];
    
        const addLog = (message: string, player1?: Player, player2?: Player) => {
            logs.push(this.createNewLog(message, player1, player2));
        };
    
        switch (combat.message) {
            case CombatResults.ATTACK_DEFEATED: {
                if (this._hasCombatEnded) return;
                const [winner, loser] = players as [Player, Player];
                addLog(`Fin du combat. ${winner.name} a gagné. ${loser.name} a perdu.`, winner, loser);
                this._hasCombatEnded = true;
                if ((winner.victories as number) >= 3) {
                    const names = this._remainingPlayers.value.map(player => player.name).join(", ");
                    addLog(`Fin de la partie. Merci à ${names} d'avoir participé à la partie !`);
                }
                break;
            }
    
            case CombatResults.ATTACK_NOT_DEFEATED: {
                if (this.playerService.player.id !== attacker.id && this.playerService.player.id !== defender.id) return;
                addLog(`${attacker.name} a attaqué ${defender.name}!`, players[0], players[1]);
                addLog(`${attacker.name} a roulé un ${combat.diceAttack}, ${defender.name} a roulé ${combat.diceDefense}`, players[0], players[1]);
                break;
            }
    
            case CombatResults.ESCAPE_SUCCEEDED:
                if (this.playerService.player.id !== attacker.id && this.playerService.player.id !== defender.id) return;
                addLog(`${attacker.name} tente de fuir ${defender.name}!`, players[0], players[1]);
                addLog(`${attacker.name} a fui ${defender.name}!`, players[0], players[1]);
                break;
    
            case CombatResults.ESCAPE_FAILED:
                if (this.playerService.player.id !== attacker.id && this.playerService.player.id !== defender.id) return;
                addLog(`${attacker.name} tente de fuir ${defender.name}!`, players[0], players[1]);
                addLog(`${attacker.name} n'a pas pu fuir ${defender.name}!`, players[0], players[1]);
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