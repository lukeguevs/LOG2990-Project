import { TestBed } from '@angular/core/testing';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { GAME_DATA, MOCK_PLAYERS, MOCK_ROOM, TOGGLE_DOOR_DATA } from '@common/constants.spec';
import { TileTypes } from '@common/enums';
import { Grid } from '@common/interfaces';
import { BehaviorSubject, of } from 'rxjs';
import { ActionService } from './action.service';

describe('ActionService', () => {
    let actionService: ActionService;
    let activeGridService: jasmine.SpyObj<ActiveGridService>;
    let playerService: jasmine.SpyObj<PlayerService>;
    let socketService: jasmine.SpyObj<SocketService>;
    let turnService: jasmine.SpyObj<TurnService>;

    const mockGrid = MOCK_ROOM.map;
    let mockGridSubject: BehaviorSubject<Grid | undefined>;
    const mockPlayer = MOCK_PLAYERS[0];
    const toggleDoorData = TOGGLE_DOOR_DATA;

    beforeEach(() => {
        mockGridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);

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

        TestBed.configureTestingModule({
            providers: [
                ActionService,
                { provide: ActiveGridService, useValue: activeGridService },
                { provide: PlayerService, useValue: playerService },
                { provide: SocketService, useValue: socketService },
                { provide: TurnService, useValue: turnService },
            ],
        });

        actionService = TestBed.inject(ActionService);
    });

    it('should be created', () => {
        expect(actionService).toBeTruthy();
    });

    it('should return true if a specific player is adjacent', () => {
        const grid: Grid = JSON.parse(JSON.stringify(GAME_DATA));
        grid.board[0][1].player = undefined;
        grid.board[0][0].player = mockPlayer;
        const result = actionService.isSpecificPlayerAdjacent(0, 1, mockPlayer.id, grid);
        expect(result).toBeTrue();
    });

    it('should return false if a specific player is not adjacent', () => {
        const grid: Grid = JSON.parse(JSON.stringify(GAME_DATA));
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        const result = actionService.isSpecificPlayerAdjacent(4, 4, 'nonexistent', grid);
        expect(result).toBeFalse();
    });

    it('should emit DoorUpdate and call onToggledDoor', () => {
        const gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
        const toggleSpy = spyOn(actionService, 'onToggledDoor');
        actionService.toggleDoorListener(gridSubject);

        const data = toggleDoorData;
        const callback = socketService.on.calls.mostRecent().args[1];
        callback(data);

        expect(toggleSpy).toHaveBeenCalledWith(gridSubject, data);
    });

    it('should update tile type in onToggledDoor', () => {
        const gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
        const data = toggleDoorData;
        actionService.onToggledDoor(gridSubject, data);
        expect(gridSubject.value?.board[0][0].tile).toBe(TileTypes.OPENED_DOOR);
    });

    it('should send toggled door message if action is left', () => {
        actionService.sendToggledDoor({ x: 0, y: 0 }, 'room1', TileTypes.OPENED_DOOR);
        expect(socketService.sendMessage).toHaveBeenCalled();
    });

    it('should return current value of isActionClicked', () => {
        actionService.isActionClicked = true;
        expect(actionService.isActionClicked).toBeTrue();
    });

    it('should return current value of hasActionLeft', () => {
        expect(actionService.hasActionLeft).toBeTrue();
    });

    it('should return null from getPlayerPosition when not found', () => {
        const mockGridCopy = JSON.parse(JSON.stringify(mockGrid));
        for (const row of mockGridCopy.board) {
            for (const cell of row) {
                cell.player = null;
            }
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = (actionService as any).getPlayerPosition(mockGridCopy);
        expect(result).toBeNull();
    });

    it('should unsubscribe from listeners on destroy', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const unsubscribeSpy = spyOn(actionService as any, 'stopTrackingGrid');
        actionService.ngOnDestroy();
        expect(unsubscribeSpy).toHaveBeenCalled();
    });
});
