import { TestBed } from '@angular/core/testing';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { AlertService } from '@app/services/alert/alert.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { MOCK_COMBAT, MOCK_PLAYERS, MOCK_ROOM } from '@common/constants.spec';
import { Actions, CombatResults, TileTypes } from '@common/enums';
import { CombatUpdate, Grid, ToggleDoor } from '@common/interfaces';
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

    it('should start tracking grid and check adjacent players or doors', () => {
        combatService.startTrackingGrid();
        expect(mockGridSubject.value).toEqual(mockGrid);
        expect(combatService['_isAction']).toBe(false);
    });

    it('should stop tracking grid and unsubscribe', () => {
        combatService.startTrackingGrid();
        combatService.stopTrackingGrid();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        expect((combatService as any)._gridSubscription).toBeUndefined();
    });

    it('should send combat action', () => {
        combatService.sendCombatAction('room1', mockPlayer, Actions.ATTACK);
        expect(socketService.sendMessage).toHaveBeenCalledWith('combatAction', {
            playerId: 'player1000',
            action: Actions.ATTACK,
            roomId: 'room1',
        });
    });

    it('should send combat init', () => {
        combatService['_attackedPlayer'] = MOCK_PLAYERS[0];
        combatService.sendCombatInit('room1', MOCK_PLAYERS[0], Actions.ATTACK);
        expect(socketService.sendMessage).toHaveBeenCalledWith('combatStarted', {
            playerId: 'player1000',
            action: Actions.ATTACK,
            roomId: 'room1',
            target: MOCK_PLAYERS[0],
        });
    });

    it('should send toggled door', () => {
        combatService.sendToggledDoor({ x: 1, y: 1 }, 'room1', TileTypes.OPENED_DOOR);
        expect(socketService.sendMessage).toHaveBeenCalledWith('toggledDoor', {
            position: { x: 1, y: 1 },
            roomId: 'room1',
            isOpened: true,
            player: MOCK_PLAYERS[0],
        });
    });

    it('should handle toggled door', () => {
        const gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
        combatService.toggleDoorListener(gridSubject);
        const data: ToggleDoor = { position: { x: 1, y: 1 }, isOpened: true };
        combatService.onToggledDoor(gridSubject, data);
        expect(gridSubject.value?.board[1][1].tile).toBe(TileTypes.OPENED_DOOR);
    });

    it('should handle combat update', () => {
        const combatUpdate: CombatUpdate = {
            message: CombatResults.ATTACK_DEFEATED,
            gameState: {
                players: [mockPlayer],
                combat: MOCK_COMBAT,
            },
            roomId: 'room1',
        };
        combatService.onCombatUpdate();
        socketService.on.calls.argsFor(0)[1](combatUpdate);
        expect(combatService['_combatUpdateData']).toEqual(combatUpdate);
    });

    it('should handle combat started', () => {
        const combatUpdate: CombatUpdate = {
            message: CombatResults.ATTACK_DEFEATED,
            gameState: {
                players: [mockPlayer],
                combat: MOCK_COMBAT,
            },
            roomId: 'room1',
        };
        combatService.onCombatStarted();
        socketService.on.calls.argsFor(0)[1](combatUpdate);
        expect(combatService['_combatInitiator']).toEqual(mockPlayer);
    });

    it('should handle player disconnect', async () => {
        const combatUpdate: CombatUpdate = {
            message: CombatResults.ATTACK_DEFEATED,
            gameState: {
                players: [mockPlayer],
                combat: MOCK_COMBAT,
            },
            roomId: 'room1',
        };
        (combatService as CombatService)['_combatUpdateData'] = combatUpdate;
        (combatService as CombatService).onPlayerDisconnect();
        socketService.on.calls.argsFor(0)[1]({ playerId: 'player2' });
        expect(alertService.announceWinner).not.toHaveBeenCalled();
    });

    it('should check turn after combat ends', async () => {
        const otherPlayer = MOCK_PLAYERS[2];

        turnService.getCurrentTurn.and.returnValue(of(otherPlayer));

        const combatUpdate: CombatUpdate = {
            message: CombatResults.ATTACK_DEFEATED,
            gameState: {
                players: [mockPlayer],
                combat: MOCK_COMBAT,
            },
            roomId: 'room1',
        };

        await combatService.checkTurn(combatUpdate);

        expect(turnService.nextTurn).toHaveBeenCalled();
    });

    it('should return null when player is not on the grid', () => {
        if (MOCK_ROOM.map) {
            MOCK_ROOM.map.board[0][0].player = MOCK_PLAYERS[1];
            MOCK_ROOM.map.board[1][0].player = undefined;
            playerService.player = MOCK_PLAYERS[2];
            const result = combatService['getPlayerPosition'](MOCK_ROOM.map);
            expect(result).toBeDefined();
        }
    });

    it('should return true for a valid position', () => {
        const grid = { gridSize: 5 } as Grid;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
        const result = (combatService as any).isValidPosition(2, 3, grid);
        expect(result).toBeTrue();
    });

    it('should return false for a negative row', () => {
        const grid = { gridSize: 5 } as Grid;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
        const result = (combatService as any).isValidPosition(-1, 3, grid);
        expect(result).toBeFalse();
    });

    it('should return false for a negative column', () => {
        const grid = { gridSize: 5 } as Grid;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = (combatService as any).isValidPosition(2, -1, grid);
        expect(result).toBeFalse();
    });

    it('should return false for row out of bounds', () => {
        const grid = { gridSize: 5 } as Grid;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
        const result = (combatService as any).isValidPosition(5, 3, grid);
        expect(result).toBeFalse();
    });

    it('should return false for column out of bounds', () => {
        const grid = { gridSize: 5 } as Grid;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-magic-numbers
        const result = (combatService as any).isValidPosition(2, 5, grid);
        expect(result).toBeFalse();
    });

    it('should return null when player is not on the grid', () => {
        if (MOCK_ROOM.map) {
            MOCK_ROOM.map.board[0][0].player = MOCK_PLAYERS[0];
            playerService.player = MOCK_PLAYERS[0];
            const result = combatService['getPlayerPosition'](MOCK_ROOM.map);
            expect(result).toEqual({ row: 0, col: 0 });
        }
    });

    it('should emit cancelEscapes when current player has max escape attempts', () => {
        const combatUpdate: CombatUpdate = {
            message: CombatResults.ATTACK_DEFEATED,
            gameState: {
                players: [{ ...mockPlayer, escapeAttempts: 0 }],
                combat: MOCK_COMBAT,
            },
            roomId: 'room1',
            diceAttack: 5,
            diceDefense: 3,
        };

        spyOn(combatService.cancelEscapes, 'emit');

        combatService.onCombatUpdate();
        socketService.on.calls.argsFor(0)[1](combatUpdate);

        expect(combatService.cancelEscapes.emit).toHaveBeenCalled();
    });
});
