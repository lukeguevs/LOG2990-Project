import { EventEmitter, Injector } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActionService } from '@app/services/action/action.service';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { MOCK_COMBAT_UPDATE, MOCK_PLAYERS, PLAYER_1, PLAYER_2 } from '@common/constants.spec';
import { Actions, CombatResults } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { CombatUpdate, GameDisconnect, Stats } from '@common/interfaces';
import { BehaviorSubject, of } from 'rxjs';
import { CombatService } from './combat.service';

describe('CombatService', () => {
    let combatService: CombatService;
    let playerService: jasmine.SpyObj<PlayerService>;
    let socketService: jasmine.SpyObj<SocketService>;
    let turnService: jasmine.SpyObj<TurnService>;
    let alertService: jasmine.SpyObj<AlertService>;
    let actionService: jasmine.SpyObj<ActionService>;
    let injector: jasmine.SpyObj<Injector>;

    let mockPlayer = MOCK_PLAYERS[0];
    let mockCombatUpdate = MOCK_COMBAT_UPDATE;

    beforeEach(() => {
        mockPlayer = MOCK_PLAYERS[0];
        mockCombatUpdate = MOCK_COMBAT_UPDATE;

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

        actionService = jasmine.createSpyObj('ActionService', [], {
            onCombatStart: new EventEmitter<void>(),
            onCombatEnded: new EventEmitter<void>(),
            hasActionLeftSubject: new BehaviorSubject<boolean>(false),
        });

        injector = jasmine.createSpyObj('Injector', ['get']);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        injector.get.and.callFake((token: any) => {
            if (token === ActionService) return actionService;
            throw new Error(`Unknown provider: ${token}`);
        });

        TestBed.configureTestingModule({
            providers: [
                CombatService,
                { provide: PlayerService, useValue: playerService },
                { provide: SocketService, useValue: socketService },
                { provide: TurnService, useValue: turnService },
                { provide: AlertService, useValue: alertService },
                { provide: Injector, useValue: injector },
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
                        initialStats: { attacker: { ...PLAYER_1.stats } as Stats, defender: { ...PLAYER_2.stats } as Stats },
                    },
                    players: [mockPlayer],
                },
                diceAttack: 3,
                diceDefense: 2,
                message: '',
                roomId: '123',
            };

            playerService.player.id = 'currentPlayerId';
        });

        it('should emit diceRoll with correct data when combat update is received', () => {
            spyOn(combatService.diceRoll, 'emit');

            const callback = socketService.on.calls.argsFor(2)[1] as (data: CombatUpdate) => void;
            callback(mockCombatUpdateData);

            expect(combatService.diceRoll.emit).toHaveBeenCalledWith({
                // eslint-disable-next-line  @typescript-eslint/no-non-null-assertion
                defenseRoll: mockCombatUpdateData.diceDefense!,
                // eslint-disable-next-line  @typescript-eslint/no-non-null-assertion
                attackRoll: mockCombatUpdateData.diceAttack!,
                // eslint-disable-next-line  @typescript-eslint/no-non-null-assertion
                attackingPlayerId: mockCombatUpdateData?.gameState?.combat?.attacker!,
                // eslint-disable-next-line  @typescript-eslint/no-non-null-assertion
                defendingPlayerId: mockCombatUpdateData?.gameState?.combat?.defender!,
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
                // eslint-disable-next-line  @typescript-eslint/no-non-null-assertion
                playerId: mockCombatUpdateData.gameState?.combat?.turn!,
            });
        });

        it('should emit cancelEscapes when player has max escape attempts', () => {
            spyOn(combatService.cancelEscapes, 'emit');
            // eslint-disable-next-line  @typescript-eslint/no-non-null-assertion
            mockCombatUpdateData.gameState!.players = [
                {
                    ...mockPlayer,
                    id: playerService.player.id,
                    escapeAttempts: 0,
                },
            ];

            const callback = socketService.on.calls.argsFor(2)[1] as (data: CombatUpdate) => void;
            callback(mockCombatUpdateData);

            expect(combatService.cancelEscapes.emit).toHaveBeenCalled();
        });

        it('should call combatEnded when attack is defeated', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            spyOn(combatService as any, 'combatEnded');
            mockCombatUpdateData.message = CombatResults.ATTACK_DEFEATED;

            const callback = socketService.on.calls.argsFor(2)[1] as (data: CombatUpdate) => void;
            callback(mockCombatUpdateData);

            expect(combatService['combatEnded']).toHaveBeenCalledWith(mockCombatUpdateData);
        });

        it('should call combatEnded when escape succeeded', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            spyOn(combatService as any, 'combatEnded');
            mockCombatUpdateData.message = CombatResults.ESCAPE_SUCCEEDED;

            const callback = socketService.on.calls.argsFor(2)[1] as (data: CombatUpdate) => void;
            callback(mockCombatUpdateData);

            expect(combatService['combatEnded']).toHaveBeenCalledWith(mockCombatUpdateData);
        });
    });

    describe('setupCombatWinnerListener', () => {
        let winnerCallback: (data: CombatUpdate) => void;

        beforeEach(() => {
            mockCombatUpdate = mockCombatUpdate = {
                ...MOCK_COMBAT_UPDATE,
                message: CombatResults.ATTACK_DEFEATED,
                roomId: 'room1',
            };
            combatService['setupCombatWinnerListener']();
            winnerCallback = socketService.on.calls.argsFor(0)[1];
        });

        it('should set combat winner when attack is defeated', () => {
            spyOn(combatService['_combatWinner'], 'next');

            winnerCallback(mockCombatUpdate);

            expect(combatService['_combatWinner'].next).toHaveBeenCalledWith(PLAYER_1.id);
        });

        it('should not set combat winner for other messages', () => {
            spyOn(combatService['_combatWinner'], 'next');
            mockCombatUpdate.message = CombatResults.ESCAPE_SUCCEEDED;

            winnerCallback(mockCombatUpdate);

            expect(combatService['_combatWinner'].next).not.toHaveBeenCalled();
        });
    });
    describe('fetchPlayers', () => {
        it('should update _gameRoomPlayers with the emitted player array', fakeAsync(() => {
            const mockPlayers = [PLAYER_1, PLAYER_2];
            const playerObservable = of(mockPlayers);
            combatService.fetchPlayers(playerObservable);
            tick();
            expect(combatService['_gameRoomPlayers']).toEqual(mockPlayers);
        }));
    });

    describe('onPlayerDisconnect', () => {
        let playerDisconnectCallback: (data: GameDisconnect) => void;
        let combatEndedSpy: jasmine.Spy;
        let fetchPlayersSpy: jasmine.Spy<() => Promise<void>>;
        beforeEach(() => {
            combatService['_combatUpdateData'] = mockCombatUpdate;
            combatService['_gameRoomPlayers'] = [PLAYER_1, PLAYER_2];
            combatEndedSpy = spyOn(actionService.onCombatEnded, 'emit');
            fetchPlayersSpy = spyOn(combatService, 'fetchPlayers').and.returnValue(Promise.resolve());
            combatService['onPlayerDisconnect']();
            const disconnectCall = socketService.on.calls.all().find((call) => call.args[0] === ActiveGameEvents.PlayerDisconnect);

            if (!disconnectCall || !disconnectCall.args[1]) {
                fail('PlayerDisconnect callback not properly registered');
            }
            // eslint-disable-next-line  @typescript-eslint/no-non-null-assertion
            playerDisconnectCallback = disconnectCall!.args[1];
        });

        afterEach(() => {
            combatEndedSpy.calls.reset();
            alertService.announceWinner.calls.reset();
            turnService.unfreezeTurn.calls.reset();
        });

        it('should handle player disconnect during combat', fakeAsync(() => {
            playerDisconnectCallback({ playerId: PLAYER_2.id });
            tick();
            expect(turnService.unfreezeTurn).toHaveBeenCalledWith(false);
        }));

        it('should not announce winner if disconnected player was not in combat', fakeAsync(() => {
            playerDisconnectCallback({ playerId: 'other-player' });
            tick();

            expect(alertService.announceWinner).not.toHaveBeenCalled();
        }));

        it('should reset hasActionLeftSubject when true', fakeAsync(() => {
            actionService.hasActionLeftSubject.next(true);
            const callback = socketService.on.calls.all()[0].args[1];
            callback({ playerId: MOCK_PLAYERS[1].id });
            tick();
            expect(actionService.hasActionLeftSubject.value).toBeTrue();
        }));

        it('should reset hasActionLeftSubject when true', fakeAsync(() => {
            actionService.hasActionLeftSubject.next(true);
            playerDisconnectCallback({ playerId: PLAYER_2.id });
            tick();
            expect(actionService.hasActionLeftSubject.value).toBeFalse();
        }));

        it('should handle fetchPlayers error silently', fakeAsync(() => {
            fetchPlayersSpy.and.returnValue(Promise.reject('mock error'));
            spyOn(console, 'error');
            playerDisconnectCallback({ playerId: PLAYER_2.id });
            tick();
        }));
    });

    describe('combatUpdateData getter', () => {
        it('should return the current combat update data', () => {
            combatService['_combatUpdateData'] = MOCK_COMBAT_UPDATE;
            const result = combatService.combatUpdateData;
            expect(result).toEqual(MOCK_COMBAT_UPDATE);
        });
    });
});
