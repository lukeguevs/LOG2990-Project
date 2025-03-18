import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { AlertService } from '@app/services/alert/alert.service';
import { CombatService } from '@app/services/combat/combat.service';
import { PlayerService } from '@app/services/player/player.service';
import { TurnService } from '@app/services/turn/turn-service';
import { AVATARS } from '@common/avatar';
import { TILE_IMAGES } from '@common/constants';
import { GAME_DATA } from '@common/constants.spec';
import { TileTypes } from '@common/enums';
import { Grid } from '@common/interfaces';
import { Position } from '@common/types';
import { of, Subject } from 'rxjs';
import { ActiveGridComponent } from './active-grid.component';

describe('ActiveGridComponent', () => {
  let component: ActiveGridComponent;
  let fixture: ComponentFixture<ActiveGridComponent>;
  let activeGridServiceMock: any;
  let playerServiceMock: any;
  let combatServiceMock: any;
  let turnServiceMock: any;
  let alertServiceMock: any;

    beforeEach(async () => {
        activeGridServiceMock = {
            gridSubject: new Subject(),
            grid$: of(GAME_DATA),
            loadGrid: jasmine.createSpy('loadGrid'),
            init: jasmine.createSpy('init'),
            handleClick: jasmine.createSpy('handleClick'),
            handleHovered: jasmine.createSpy('handleHovered'),
            handleUnhovered: jasmine.createSpy('handleUnhovered'),
            getReachableTile: jasmine.createSpy('getReachableTile'),
            getHighlightedTile: jasmine.createSpy('getHighlightedTile'),
            findAndSelectPlayer: jasmine.createSpy('findAndSelectPlayer'),
            deselectPlayer: jasmine.createSpy('deselectPlayer'),
            isOpposingPlayer: jasmine.createSpy('isOpposingPlayer'),
            isDebug: false,
            canStillMove: of(true),
            ngOnDestroy: jasmine.createSpy('ngOnDestroy'),
            getIsIceAdjacent: jasmine.createSpy('getIsIceAdjacent'),
            };

            playerServiceMock = {
            roomId: 'room1',
            player: { id: 'player1', avatar: 'avatar1' },
        };

        combatServiceMock = {
        setupListeners: jasmine.createSpy('setupListeners'),
        hasActionLeftSubject: new Subject(),
        getAdjacentPlayerOrDoor: jasmine.createSpy('getAdjacentPlayerOrDoor'),
        isActionClicked: false,
        isCombat: false,
        sendCombatInit: jasmine.createSpy('sendCombatInit'),
        sendToggledDoor: jasmine.createSpy('sendToggledDoor'),
        turnOffListeners: jasmine.createSpy('turnOffListeners'),
        hasActionLeft: true,
        isSpecificPlayerAdjacent: jasmine.createSpy('isSpecificPlayerAdjacent'),
        };

        turnServiceMock = {
        isMyTurn: jasmine.createSpy('isMyTurn').and.returnValue(true),
        freezeTurn: jasmine.createSpy('freezeTurn'),
        nextTurn: jasmine.createSpy('nextTurn'),
        isBlocking: false,
        timeLeft: 10,
        };

        alertServiceMock = {
        tileInfo: jasmine.createSpy('tileInfo'),
        };

        await TestBed.configureTestingModule({
        imports: [ActiveGridComponent],
        providers: [
            { provide: ActiveGridService, useValue: activeGridServiceMock },
            { provide: PlayerService, useValue: playerServiceMock },
            { provide: CombatService, useValue: combatServiceMock },
            { provide: TurnService, useValue: turnServiceMock },
            { provide: AlertService, useValue: alertServiceMock },
        ],
        }).compileComponents();

        fixture = TestBed.createComponent(ActiveGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.destroy();
    });

    it('should return true if grid is defined', () => {
        component['_grid'] = GAME_DATA as Grid;
        expect(component.isDefined()).toBeTrue();
    });

    it('should return true if tile is a door and conditions are met', () => {
        component['_grid'] = {
            gridSize: 10,
            board: [[{ tile: TileTypes.DOOR }], [{ tile: TileTypes.DEFAULT, player: activeGridServiceMock.player }]],
        } as Grid;
        spyOn(component, 'isMyTurn').and.returnValue(true);
        spyOn(component, 'getIsAction').and.returnValue(true);
        spyOn(component, 'getAdjacentPlayers').and.returnValue(true);
        spyOn(component, 'hasActionsLeft').and.returnValue(true);
    
        expect(component.isDoor(0, 0)).toBeTrue();
    });
    
    it('should return false if tile is not a door', () => {
        component['_grid'] = {
            gridSize: 10,
            board: [[{ tile: TileTypes.DEFAULT }]],
        } as Grid;
        expect(component.isDoor(0,0)).toBeFalse();
    });

    it('should return the correct tile image', () => {
        component['_grid'] = {
            gridSize: 10,
            board: [[{ tile: TileTypes.DEFAULT }]],
        } as Grid;
        const expectedImage = TILE_IMAGES.get(TileTypes.DEFAULT) as string;
        expect(component.getTileImage(0,0)).toBe(expectedImage);
    });

    it('should return the default avatar if player has no avatar', () => {
        component['_grid'] = {
            gridSize: 10,
            board: [[{ player: { id: 'player1' } }]],
        } as Grid;
        expect(component.getPlayerAvatar(0,0)).toBe(AVATARS[0].idle);
    });
    
    it('should return the player\'s avatar if available', () => {
        component['_grid'] = {
            gridSize: 10,
            board: [[{ player: { id: 'player1', avatar: 'avatar1' } }]],
        } as Grid;
        expect(component.getPlayerAvatar(0,0)).toBe(AVATARS[0].idle);
    });

    it('should call activeGridService.handleClick with correct parameters', () => {
        const mockEvent = { button: 0 } as MouseEvent;
        const mockPosition = { x: 1, y: 2 } as Position;
        const mockGrid = GAME_DATA as Grid;
    
        component['_grid'] = mockGrid;
        component.tileClick(mockEvent, mockPosition);
    
        expect(activeGridServiceMock.handleClick).toHaveBeenCalledWith({
            event: mockEvent,
            position: mockPosition,
            grid: mockGrid,
        });
    });

    // it('should call tileClick and openInfo if data is returned and not in debug mode', () => {
    //     const mockEvent = { preventDefault: jasmine.createSpy(), button: 2 } as unknown as MouseEvent;
    //     const mockPosition = { x: 1, y: 2 } as Position;
    //     const mockData = 'test data';
    
    //     spyOn(component, 'tileClick').and.returnValue(mockData);
    //     spyOn(component, 'openInfo');
    
    //     component.onRightClick(mockEvent, mockPosition);
    
    //     expect(mockEvent.preventDefault).toHaveBeenCalled();
    //     expect(component.tileClick).toHaveBeenCalledWith(mockEvent, mockPosition);
    //     expect(component.openInfo).toHaveBeenCalledWith(mockData, mockEvent);
    // });
    
    // it('should not call openInfo if in debug mode', () => {
    //     const mockEvent = { preventDefault: jasmine.createSpy(), button: 2 } as unknown as MouseEvent;
    //     const mockPosition = { x: 1, y: 2 } as Position;
    //     const mockData = 'test data';
    
    //     spyOn(component, 'tileClick').and.returnValue(mockData);
    //     spyOn(component, 'openInfo');
    //     activeGridServiceMock.isDebug = true;
    
    //     component.onRightClick(mockEvent, mockPosition);
    
    //     expect(mockEvent.preventDefault).toHaveBeenCalled();
    //     expect(component.tileClick).toHaveBeenCalledWith(mockEvent, mockPosition);
    //     expect(component.openInfo).not.toHaveBeenCalled();
    // });

    it('should toggle door state if tile is a door and conditions are met', () => {
        const mockPosition = { x: 1, y: 2 };
        const mockCell = { tile: TileTypes.DOOR, canCombat: false };
        const mockGrid = {
            gridSize: 10,
            board: [[], [mockCell]],
        } as Grid;
    
        component['_grid'] = mockGrid;
        combatServiceMock.isActionClicked = true;
        activeGridServiceMock.isMoving = false;
        spyOn(component, 'isDoor').and.returnValue(true);
        spyOn(activeGridServiceMock, 'deselectPlayer');
        spyOn(combatServiceMock, 'sendToggledDoor');
    
        component.onTileDoubleClick(mockPosition);
    
        expect(activeGridServiceMock.deselectPlayer).toHaveBeenCalled();
        expect(combatServiceMock.sendToggledDoor).toHaveBeenCalledWith(
            mockPosition,
            playerServiceMock.roomId,
            TileTypes.OPENED_DOOR
        );
    });
    
    it('should start combat if tile is an opposing player and conditions are met', () => {
        const mockPosition = { x: 1, y: 2 };
        const mockCell = { tile: TileTypes.DEFAULT, canCombat: true, player: { id: 'player2' } };
        const mockGrid = {
            gridSize: 10,
            board: [[], [mockCell]],
        } as Grid;
    
        component['_grid'] = mockGrid;
        combatServiceMock.isActionClicked = true;
        activeGridServiceMock.isMoving = false;
        spyOn(component, 'isDoor').and.returnValue(false);
        spyOn(activeGridServiceMock, 'isOpposingPlayer').and.returnValue(true);
        spyOn(component, 'startCombat');
    
        component.onTileDoubleClick(mockPosition);
    
        expect(activeGridServiceMock.deselectPlayer).toHaveBeenCalled();
        expect(combatServiceMock.isCombat).toBeTrue();
        expect(component.startCombat).toHaveBeenCalled();
    });
});
