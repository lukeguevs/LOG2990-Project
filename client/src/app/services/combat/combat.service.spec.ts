import { TestBed } from '@angular/core/testing';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { MOCK_PLAYERS, MOCK_ROOM, PLAYER_1, PLAYER_2 } from '@common/constants.spec';
import { Actions, CombatResults } from '@common/enums';
import { CombatUpdate, Grid, Stats } from '@common/interfaces';
import { BehaviorSubject, of } from 'rxjs';
import { CombatService } from './combat.service';

describe('CombatService', () => {
    let combatService: CombatService;
    let activeGridService: jasmine.SpyObj<ActiveGridService>;
    let playerService: jasmine.SpyObj<PlayerService>;
    let socketService: jasmine.SpyObj<SocketService>;
    let turnService: jasmine.SpyObj<TurnService>;
    let alertService: jasmine.SpyObj<AlertService>;

    let mockGrid = MOCK_ROOM.map;
    let mockGridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
    let mockPlayer = MOCK_PLAYERS[0];

    beforeEach(() => {
        mockGrid = MOCK_ROOM.map;
        mockGridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
        mockPlayer = MOCK_PLAYERS[0];

        activeGridService = jasmine.createSpyObj('ActiveGridService', [], {
            grid$: mockGridSubject.asObservable(),
        });

        playerService = jasmine.createSpyObj('PlayerService', ['getPlayers'], {
            player: mockPlayer,
        });
        playerService.getPlayers.and.returnValue(of([mockPlayer]));

        socketService = jasmine.createSpyObj('SocketService', ['sendMessage', 'on', 'off']);

        turnService = jasmine.createSpyObj('TurnService', ['getCurrentTurn', 'isMyTurn', 'nextTurn', 'unfreezeTurn'], {
            onNewTurn: new BehaviorSubject<void>(undefined),
        });
        turnService.getCurrentTurn.and.returnValue(of(mockPlayer));
        turnService.isMyTurn.and.returnValue(true);

        alertService = jasmine.createSpyObj('AlertService', ['announceWinner']);

        TestBed.configureTestingModule({
            providers: [
                CombatService,
                { provide: ActiveGridService, useValue: activeGridService },
                { provide: PlayerService, useValue: playerService },
                { provide: SocketService, useValue: socketService },
                { provide: TurnService, useValue: turnService },
                { provide: AlertService, useValue: alertService },
            ],
        });

        combatService = TestBed.inject(CombatService);
    });

    it('should be created', () => {
        expect(combatService).toBeTruthy();
    });

    it('should send combat action', () => {
        combatService.sendCombatAction('room1', mockPlayer, Actions.ATTACK);
        expect(socketService.sendMessage).toHaveBeenCalledWith('combatAction', {
            playerId: mockPlayer.id,
            action: Actions.ATTACK,
            roomId: 'room1',
        });
    });

    it('should send combat init', () => {
        combatService['attackedPlayer'] = MOCK_PLAYERS[0];
        combatService.sendCombatInit('room1', MOCK_PLAYERS[0], Actions.ATTACK);
        expect(socketService.sendMessage).toHaveBeenCalledWith('combatStarted', {
            playerId: MOCK_PLAYERS[0].id,
            action: Actions.ATTACK,
            roomId: 'room1',
            target: MOCK_PLAYERS[0],
        });
    });

    describe('updateEscapeAttempts', () => {
        it('should emit escapeAttemptsUpdated event with the correct playerId', () => {
            const playerId = 'player1';
            spyOn(combatService.escapeAttemptsUpdated, 'emit');

            combatService.updateEscapeAttempts(playerId);

            expect(combatService.escapeAttemptsUpdated.emit).toHaveBeenCalledWith({ playerId });
        });

        it('should not emit escapeAttemptsUpdated event if playerId is undefined', () => {
            spyOn(combatService.escapeAttemptsUpdated, 'emit');

            combatService.updateEscapeAttempts(undefined);

            expect(combatService.escapeAttemptsUpdated.emit).not.toHaveBeenCalled();
        });
    });

    describe('getCombatWinner', () => {
        it('should return an observable of the combat winner', () => {
            const mockWinnerId = 'player1';
            combatService['_combatWinner'].next(mockWinnerId);

            let result: string | undefined;
            combatService.getCombatWinner().subscribe((winnerId) => {
                result = winnerId;
            });

            expect(result).toEqual(mockWinnerId);
        });
    });

    it('should get combatInitiator', () => {
        const mock = MOCK_PLAYERS[1];
        combatService['combatInitiator'] = mock;
        expect(combatService.combatInitiator).toEqual(mock);
    });

    it('should get attackedPlayer', () => {
        const mock = MOCK_PLAYERS[0];
        combatService['attackedPlayer'] = mock;
        expect(combatService.attackedPlayer).toEqual(mock);
    });

    describe('onCombatUpdate', () => {
        let mockCombatUpdateData: CombatUpdate;
    
        beforeEach(() => {
            mockCombatUpdateData = {
                gameState: {
                    combat: {
                        attacker: 'attackerId',
                        defender: 'defenderId',
                        turn: 'currentPlayerId',
                        initialStats: {attacker: { ...PLAYER_1.stats } as Stats,
                                            defender: { ...PLAYER_2.stats } as Stats,}
                    },
                    players: [mockPlayer]
                },
                diceAttack: 3,
                diceDefense: 2,
                message: '',
                roomId: '123'
            };
    
            playerService.player.id = 'currentPlayerId';
        });
    
        it('should emit diceRoll with correct data when combat update is received', () => {
            spyOn(combatService.diceRoll, 'emit');
            
            const callback = socketService.on.calls.argsFor(2)[1] as (data: CombatUpdate) => void;
            callback(mockCombatUpdateData);
    
            expect(combatService.diceRoll.emit).toHaveBeenCalledWith({
                defenseRoll: mockCombatUpdateData.diceDefense!,
                attackRoll: mockCombatUpdateData.diceAttack!,
                attackingPlayerId: mockCombatUpdateData?.gameState?.combat?.attacker!,
                defendingPlayerId: mockCombatUpdateData?.gameState?.combat?.defender!
            });
        });
    
        it('should emit choicePopUp when current player is the starting player', () => {
            spyOn(combatService.choicePopUp, 'emit');
            
            const callback = socketService.on.calls.argsFor(2)[1] as (data: CombatUpdate) => void;
            callback(mockCombatUpdateData);
    
            expect(combatService.choicePopUp.emit).toHaveBeenCalled();
        });
    
        it('should update escape attempts when escape failed', () => {
            spyOn(combatService.escapeAttemptsUpdated, 'emit');
            mockCombatUpdateData.message = CombatResults.ESCAPE_FAILED;
            
            const callback = socketService.on.calls.argsFor(2)[1] as (data: CombatUpdate) => void;
            callback(mockCombatUpdateData);
    
            expect(combatService.escapeAttemptsUpdated.emit).toHaveBeenCalledWith({
                playerId: mockCombatUpdateData.gameState?.combat?.turn!
            });
        });
    
        it('should emit cancelEscapes when player has max escape attempts', () => {
            spyOn(combatService.cancelEscapes, 'emit');
            mockCombatUpdateData.gameState!.players = [{ 
                ...mockPlayer, 
                id: playerService.player.id, 
                escapeAttempts: 0 
            }];
            
            const callback = socketService.on.calls.argsFor(2)[1] as (data: CombatUpdate) => void;
            callback(mockCombatUpdateData);
    
            expect(combatService.cancelEscapes.emit).toHaveBeenCalled();
        });
    
        it('should call combatEnded when attack is defeated', () => {
            spyOn(combatService as any, 'combatEnded');
            mockCombatUpdateData.message = CombatResults.ATTACK_DEFEATED;
            
            const callback = socketService.on.calls.argsFor(2)[1] as (data: CombatUpdate) => void;
            callback(mockCombatUpdateData);
    
            expect(combatService['combatEnded']).toHaveBeenCalledWith(mockCombatUpdateData);
        });
    
        it('should call combatEnded when escape succeeded', () => {
            spyOn(combatService as any, 'combatEnded');
            mockCombatUpdateData.message = CombatResults.ESCAPE_SUCCEEDED;
            
            const callback = socketService.on.calls.argsFor(2)[1] as (data: CombatUpdate) => void;
            callback(mockCombatUpdateData);
    
            expect(combatService['combatEnded']).toHaveBeenCalledWith(mockCombatUpdateData);
        });
    });
});
