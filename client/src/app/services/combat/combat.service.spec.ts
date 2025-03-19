import { TestBed } from '@angular/core/testing';
import { CombatService } from './combat.service';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { AlertService } from '@app/services/alert/alert.service';
import { BehaviorSubject, of } from 'rxjs';
import { Actions, TileTypes } from '@common/enums';
import { CombatUpdate, Grid, ToggleDoor } from '@common/interfaces';
import { MOCK_COMBAT, MOCK_PLAYERS, MOCK_ROOM } from '@common/constants.spec';

describe('CombatService', () => {
    let combatService: CombatService;
    let activeGridService: jasmine.SpyObj<ActiveGridService>;
    let playerService: jasmine.SpyObj<PlayerService>;
    let socketService: jasmine.SpyObj<SocketService>;
    let turnService: jasmine.SpyObj<TurnService>;
    let alertService: jasmine.SpyObj<AlertService>;

    const mockGrid = MOCK_ROOM.map;

    const mockGridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);


    const mockPlayer = MOCK_PLAYERS[0];

    beforeEach(() => {
        activeGridService = jasmine.createSpyObj('ActiveGridService', [], {
            grid$: mockGridSubject.asObservable(),
        });

        playerService= jasmine.createSpyObj('PlayerService', ['getPlayers'], {
            player: mockPlayer,
        });
        playerService.getPlayers.and.returnValue(of([mockPlayer]));

        socketService= jasmine.createSpyObj('SocketService', ['sendMessage', 'on', 'off']);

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
        expect((combatService as any)._isAction).toBe(true); 
    });

    it('should stop tracking grid and unsubscribe', () => {
        combatService.startTrackingGrid();
        combatService.stopTrackingGrid();
        expect((combatService as any)._gridSubscription).toBeUndefined();
    });

    it('should send combat action', () => {
        combatService.sendCombatAction('room1', mockPlayer, Actions.ATTACK);
        expect(socketService.sendMessage).toHaveBeenCalledWith('CombatAction', {
            playerId: 'player1',
            action: 'ATTACK',
            roomId: 'room1',
        });
    });

    it('should send combat init', () => {
        (combatService as any)._attackedPlayer = mockPlayer;
        combatService.sendCombatInit('room1', mockPlayer, 'ATTACK');
        expect(socketService.sendMessage).toHaveBeenCalledWith('CombatStarted', {
            playerId: 'player1',
            action: 'ATTACK',
            roomId: 'room1',
            target: mockPlayer,
        });
    });

    it('should send toggled door', () => {
        combatService.sendToggledDoor({ x: 1, y: 1 }, 'room1', TileTypes.OPENED_DOOR);
        expect(socketService.sendMessage).toHaveBeenCalledWith('ToggledDoor', {
            position: { x: 1, y: 1 },
            roomId: 'room1',
            isOpened: true,
        });
    });

    it('should handle toggled door', () => {
        const gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
        combatService.toggleDoorListener(gridSubject);
        const data: ToggleDoor = { position: { x: 1, y: 1 }, isOpened: true };
        (combatService as any).onToggledDoor(gridSubject, data);
        expect(gridSubject.value?.board[1][1].tile).toBe(TileTypes.OPENED_DOOR);
    });

    it('should handle combat update', () => {
        const combatUpdate: CombatUpdate = {
            message: 'ATTACK_DEFEATED',
            gameState: {
                players: [mockPlayer],
                combat: MOCK_COMBAT,
            },
            roomId: 'room1'
        };
        (combatService as any).onCombatUpdate();
        socketService.on.calls.argsFor(0)[1](combatUpdate);
        expect((combatService as any)._combatUpdateData).toEqual(combatUpdate);
    });

    it('should handle combat started', () => {
        const combatUpdate: CombatUpdate = {
            message: 'ATTACK_DEFEATED',
            gameState: {
                players: [mockPlayer],
                combat: MOCK_COMBAT,
            },
            roomId: 'room1'
        };
        (combatService as any).onCombatStarted();
        socketService.on.calls.argsFor(0)[1](combatUpdate);
        expect((combatService as any)._combatInitiator).toEqual(mockPlayer);
    });

    it('should handle player disconnect', async () => {
        const combatUpdate: CombatUpdate = {
            message: 'ATTACK_DEFEATED',
            gameState: {
                players: [mockPlayer],
                combat: MOCK_COMBAT,
            },
            roomId: 'room1'
        };
        (combatService as any)._combatUpdateData = combatUpdate;
        (combatService as any).onPlayerDisconnect();
        socketService.on.calls.argsFor(0)[1]({ playerId: 'player2' });
        expect(alertService.announceWinner).toHaveBeenCalled();
    });

    it('should check turn after combat ends', async () => {
        const combatUpdate: CombatUpdate = {
            message: 'ATTACK_DEFEATED',
            gameState: {
                players: [mockPlayer],
                combat: MOCK_COMBAT,
            },
            roomId: 'room1'
        };
        await (combatService as any).checkTurn(combatUpdate);
        expect(turnService.nextTurn).toHaveBeenCalled();
    });
});