import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ActiveClick } from '@app/interfaces/active-grid-interfaces';
import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { GAME_DATA, MOCK_PLAYERS } from '@common/constants.spec';
import { TileTypes } from '@common/enums';
import { ActiveGameEvents, DebugEvents } from '@common/gateway-events';
import { DebugResponse, Grid, Path, Player, PlayerNextPosition, Stats } from '@common/interfaces';
import { Position } from '@common/types';
import { BehaviorSubject, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { ActiveGridService } from './active-grid.service';

describe('ActiveGridService', () => {
    let service: ActiveGridService;
    let httpMock: HttpTestingController;
    let socketServiceMock: jasmine.SpyObj<SocketService>;
    let playerMovementServiceMock: jasmine.SpyObj<PlayerMovementService>;
    let routerMock: jasmine.SpyObj<Router>;
    let turnServiceMock: jasmine.SpyObj<TurnService>;
    let mockGrid: Grid = GAME_DATA as Grid;
    const mockPlayer = MOCK_PLAYERS[0];
    const iceMockTile = TileTypes.ICE;

    beforeEach(() => {
        const socketSpy = jasmine.createSpyObj('SocketService', ['sendMessage', 'on', 'off', 'disconnect']);
        const playerMovementSpy = jasmine.createSpyObj('PlayerMovementService', ['getShortestPath', 'isValidMove', 'getReachableTiles', 'movePlayer', 'getIsIceAdjacent', ]);
        const routerSpy = jasmine.createSpyObj('Router', ['navigate', 'getCurrentNavigation']);
        const turnServiceSpy = jasmine.createSpyObj('TurnService', ['init', 'ngOnDestroy', 'alert', 'isMyTurn', 'getQuittingPlayerId']);

        Object.defineProperty(turnServiceSpy, 'playerId', {
            value: 'player1',
            writable: true,
            configurable: true,
        });
        Object.defineProperty(turnServiceSpy, 'blockPlaying', {
            value: false,
            writable: true,
            configurable: true,
        });


        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule, RouterTestingModule],
            providers: [
                ActiveGridService,
                { provide: SocketService, useValue: socketSpy },
                { provide: PlayerMovementService, useValue: playerMovementSpy },
                { provide: Router, useValue: routerSpy },
                { provide: TurnService, useValue: turnServiceSpy },
            ],
        });

        service = TestBed.inject(ActiveGridService);
        httpMock = TestBed.inject(HttpTestingController);
        socketServiceMock = TestBed.inject(SocketService) as jasmine.SpyObj<SocketService>;
        playerMovementServiceMock = TestBed.inject(PlayerMovementService) as jasmine.SpyObj<PlayerMovementService>;
        routerMock = TestBed.inject(Router) as jasmine.SpyObj<Router>;
        turnServiceMock = TestBed.inject(TurnService) as jasmine.SpyObj<TurnService>;

        service['_roomId'] = 'test-room';
    });

    afterEach(() => {
        service.ngOnDestroy();
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('init', () => {
        it('should call the init method of TurnService', () => {
            if (!turnServiceMock.init.hasOwnProperty('and')) {
                spyOn(turnServiceMock, 'init');
            }
            service.init();
            expect(turnServiceMock.init).toHaveBeenCalled();
        });
    });

    describe('ActiveGridService Properties', () => {
        it('should return the correct value for isDebug getter', () => {
            service['_isDebug'] = true;
            expect(service.isDebug).toBeTrue();
        });

        it('should return the correct value for canStillMove getter', () => {
            service['_canStillMove'].next(false);
            expect(service.canStillMove.value).toBeFalse();
        });

        it('should set the _isDebug property correctly using the isDebug setter', () => {
            service.isDebug = true;
            expect(service['_isDebug']).toBeTrue();
        });

    });

    it('should handle hover events correctly', () => {
        const mockGrid: Grid = GAME_DATA as Grid;
        const mockPlayer: Player = MOCK_PLAYERS[0];
        const mockPosition: Position = { x: 0, y: 0 };
        const mockPath: Path = { positions: [mockPosition], cost: 0, turns: 0 };

        service['_gridSubject'].next(mockGrid);
        service['_selectedPlayer'] = mockPlayer;
        service['_isMoving'] = false;

        playerMovementServiceMock.getShortestPath.and.returnValue(mockPath);
        playerMovementServiceMock.highlightedPath = mockPath;
        service.handleHovered(mockPosition);
        expect(playerMovementServiceMock.getShortestPath).toHaveBeenCalledWith(service['_gridSubject'], mockPlayer, mockPosition);
        expect(playerMovementServiceMock.highlightedPath).toEqual(mockPath);

        service.handleUnhovered();
        expect(playerMovementServiceMock.highlightedPath).toEqual({ positions: [], cost: 0, turns: 0 });

        service['_isMoving'] = true; 
        playerMovementServiceMock.highlightedPath = mockPath; 
        service.handleUnhovered();
        expect(playerMovementServiceMock.highlightedPath).toEqual(mockPath);
    });

    it('should deselect player correctly', () => {
        const mockPlayer: Player = MOCK_PLAYERS[0];
        service['_selectedPlayer'] = mockPlayer;
        service['_selectedPosition'] = { x: 0, y: 0 };

        service.deselectPlayer();
        expect(service['_selectedPlayer']).toBeUndefined();
        expect(service['_selectedPosition']).toBeUndefined();
        expect(playerMovementServiceMock.reachableTiles).toEqual([]);
        expect(playerMovementServiceMock.highlightedPath).toEqual({ positions: [], cost: 0, turns: 0 });
    });

    it('should reset the service correctly', () => {
        const mockGrid: Grid = GAME_DATA as Grid;
        service['_gridSubject'].next(mockGrid);
        service['_selectedPlayer'] = MOCK_PLAYERS[0];
        service['_selectedPosition'] = { x: 0, y: 0 };

        routerMock.getCurrentNavigation.and.returnValue({ finalUrl: { toString: () => '/loading/' } } as any);

        service.reset();
        expect(service['_gridSubject'].value).toBeUndefined();
        expect(service['_selectedPlayer']).toBeUndefined();
        expect(service['_selectedPosition']).toBeUndefined();
        expect(socketServiceMock.disconnect).toHaveBeenCalled();
        expect(turnServiceMock.ngOnDestroy).toHaveBeenCalled();
    });

    it('should remove listeners on destroy', () => {
        service.ngOnDestroy();
        expect(socketServiceMock.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerStartedMoving);
        expect(socketServiceMock.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerNextPosition);
        expect(socketServiceMock.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerStoppedMoving);
        expect(socketServiceMock.off).toHaveBeenCalledWith(DebugEvents.ToggleDebug);
    });

    describe('grid$ getter', () => {
        it('should return the observable for the grid', (done) => {
            service['_gridSubject'].next(mockGrid);

            service.grid$
                .pipe(take(1))
                .subscribe((grid) => {
                    expect(grid).toEqual(mockGrid); 
                    done(); 
                });
        });
    });

    describe('handleClick', () => {
        it('should handle click events correctly', () => {
            const mockPosition: Position = { x: 0, y: 0 };
            const mockPath: Path = { positions: [mockPosition], cost: 0, turns: 0 };

            service['_gridSubject'].next(mockGrid);
            service['_selectedPlayer'] = mockPlayer;
            service['_selectedPosition'] = { x: 0, y: 0 };

            playerMovementServiceMock.getShortestPath.and.returnValue(mockPath);
            service.handleClick({ grid: mockGrid, position: mockPosition, event: { button: 0 } } as any);
            expect(playerMovementServiceMock.getShortestPath).toHaveBeenCalledWith(service['_gridSubject'], mockPlayer, mockPosition);
            expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.MovePlayer, {
                roomId: 'test-room',
                grid: mockGrid,
                player: mockPlayer,
                path: mockPath,
            });
            service['_isDebug'] = true;
            playerMovementServiceMock.isValidMove.and.returnValue(true);
            service.handleClick({ grid: mockGrid, position: mockPosition, event: { button: 2, stopPropagation: jasmine.createSpy() } } as any);
            expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.MovePlayer, {
                roomId: 'test-room',
                grid: mockGrid,
                player: mockPlayer,
                path: mockPath,
            });
        });

        it('should return the player on right-click if the cell contains a player', () => {
            const position: Position = { x: 0, y: 0 };
            mockGrid.board[position.x][position.y].player = mockPlayer;
            const activeClick: ActiveClick = {
                grid: mockGrid,
                position,
                event: { button: 2 } as MouseEvent,
            };
            const result = service.handleClick(activeClick);
            expect(result).toEqual(mockPlayer);
        });

        it('should return the tile on right-click if the cell contains a tile', () => {
            const position: Position = { x: 1, y: 1 };
            mockGrid.board[position.x][position.y].tile = iceMockTile;
            const activeClick: ActiveClick = {
                grid: mockGrid,
                position,
                event: { button: 2 } as MouseEvent, 
            };
            const result = service.handleClick(activeClick);
            expect(result).toEqual(iceMockTile);
        });

        it('should return Default TileType on right-click if the cell is empty', () => {
            const mockGrid: Grid = GAME_DATA as Grid;
            const position: Position = { x: 1, y: 1 };
            mockGrid.board[position.x][position.y].player = undefined;
            mockGrid.board[position.x][position.y].tile = TileTypes.DEFAULT;

            const activeClick: ActiveClick = {
                grid: mockGrid,
                position,
                event: { button: 2 } as MouseEvent, 
            };
            const result = service.handleClick(activeClick);
            expect(result).toBe(TileTypes.DEFAULT);
        });
    });

    describe('getReachableTile', () => {
        it('should return the reachable tile if it exists at the specified position', () => {
            const position: Position = { x: 1, y: 1 };
            const mockReachableTile: Position = { x: 1, y: 1 };
            playerMovementServiceMock.reachableTiles = [mockReachableTile];
            const result = service.getReachableTile(position);
            expect(result).toEqual(mockReachableTile);
        });

        it('should return undefined if no reachable tile exists at the specified position', () => {
            const position: Position = { x: 2, y: 2 };
            playerMovementServiceMock.reachableTiles = [{ x: 1, y: 1 }];
            const result = service.getReachableTile(position);
            expect(result).toBeUndefined();
        });
    });

    describe('getHighlightedTile', () => {
        it('should return the highlighted tile if it exists at the specified position', () => {
            const position: Position = { x: 1, y: 1 };
            const mockHighlightedTile: Position = { x: 1, y: 1 };
            playerMovementServiceMock.highlightedPath = {
                positions: [mockHighlightedTile],
                cost: 0,
                turns: 0,
            };
            const result = service.getHighlightedTile(position);
            expect(result).toEqual(mockHighlightedTile);
        });

        it('should return undefined if no highlighted tile exists at the specified position', () => {
            const position: Position = { x: 2, y: 2 };
            playerMovementServiceMock.highlightedPath = {
                positions: [{ x: 1, y: 1 }],
                cost: 0,
                turns: 0,
            };
            const result = service.getHighlightedTile(position);
            expect(result).toBeUndefined();
        });
    });

    describe('getIsIceAdjacent', () => {
        it('should call getIsIceAdjacent on PlayerMovementService and return the result', () => {
            const mockPlayerLastPosition: Position = { x: 1, y: 1 };
            const mockIsIceAdjacent = true;

            service['_gridSubject'].next(mockGrid);
            Object.defineProperty(turnServiceMock, 'playerLastPosition', {
                get: () => mockPlayerLastPosition,
            });
            playerMovementServiceMock.getIsIceAdjacent.and.returnValue(mockIsIceAdjacent);
            const result = service.getIsIceAdjacent();
            expect(playerMovementServiceMock.getIsIceAdjacent).toHaveBeenCalledWith(service['_gridSubject'], mockPlayerLastPosition);
            expect(result).toBe(mockIsIceAdjacent);
        });
    });

    describe('isOpposingPlayer', () => {
        it('should return true if the player at the position is an opposing player', () => {
            const position: Position = { x: 0, y: 0 };
            mockGrid.board[position.x][position.y].player = mockPlayer;
            service['_gridSubject'].next(mockGrid);
            Object.defineProperty(turnServiceMock, 'playerId', {
                get: () => 'otherId',
                configurable: true,
            });
            const result = service.isOpposingPlayer(position);
            expect(result).toBeTrue();
        });

        it('should return false if the player at the position is the current player', () => {
            const position: Position = { x: 0, y: 0 };
            mockGrid.board[position.x][position.y].player = mockPlayer;
            service['_gridSubject'].next(mockGrid);
            Object.defineProperty(turnServiceMock, 'playerId', {
                get: () => mockPlayer.id,
                configurable: true,
            });
            const result = service.isOpposingPlayer(position);
            expect(result).toBeFalse();
        });

        it('should return false if there is no player at the position', () => {
            const position: Position = { x: 0, y: 0 };
            mockGrid.board[position.x][position.y].player = undefined;
            service['_gridSubject'].next(mockGrid);
            const result = service.isOpposingPlayer(position);
            expect(result).toBeUndefined();
        });
    });

    describe('loadGrid', () => {
        // const mockRoomId = 'test-room';
        // const mockGrid: Grid = GAME_DATA as Grid;
        // const mockErrorResponse = { error: { error: 'Error loading grid' } };
    
        beforeEach(() => {
            routerMock.navigate.and.returnValue(Promise.resolve(true));
    
            const blockPlayingSubject = new BehaviorSubject<boolean>(false);
            Object.defineProperty(turnServiceMock, 'blockPlaying', {
                value: blockPlayingSubject,
                writable: true,
            });
        });
    
        it('should navigate to home and alert when roomId is empty', async () => {
            routerMock.navigate.and.returnValue(Promise.resolve(true));
    
            service.loadGrid('');
    
            await Promise.resolve();
    
            expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
            expect(turnServiceMock.alert).toHaveBeenCalledWith('Vous avez quitter la partie');
        });
    
        // it('should clear reachableTiles, set _roomId, and make an HTTP POST request when roomId is provided', () => {
        //     service.loadGrid(mockRoomId);
    
        //     expect(playerMovementServiceMock.reachableTiles).toEqual([]);
    
        //     expect(service['_roomId']).toBe(mockRoomId);
    
        //     const req = httpMock.expectOne(service['apiUrl']);
        //     expect(req.request.method).toBe('POST');
        //     expect(req.request.body).toEqual({ roomId: mockRoomId });
    
        //     req.flush(mockGrid);
    
        //     expect(service['_gridSubject'].value).toEqual(mockGrid);
    
        //     expect(socketServiceMock.on).toHaveBeenCalled();
        // });
    
        // it('should handle HTTP errors by disconnecting the socket, resetting the service, navigating to home, and alerting the error', async () => {
        //     const resetSpy = spyOn(service as any, 'reset');
        
        //     service.loadGrid(mockRoomId);
        
        //     const req = httpMock.expectOne(service['apiUrl']);
        //     expect(req.request.method).toBe('POST');
        //     expect(req.request.body).toEqual({ roomId: mockRoomId });
        
        //     req.error(new ErrorEvent('Network error', { error: mockErrorResponse }), {
        //         status: 500,
        //         statusText: 'Server Error',
        //     });
        
        //     await Promise.resolve();
        
        //     expect(socketServiceMock.disconnect).toHaveBeenCalled();
        
        //     expect(resetSpy).toHaveBeenCalled();
        
        //     expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
        
        //     expect(turnServiceMock.alert).toHaveBeenCalledWith(mockErrorResponse.error.error);
        // });
    
        // it('should handle HTTP errors with a default error message if error.error is not provided', async () => {
        //     service.loadGrid(mockRoomId);
    
        //     const req = httpMock.expectOne(service['apiUrl']);
        //     expect(req.request.method).toBe('POST');
        //     expect(req.request.body).toEqual({ roomId: mockRoomId });
    
        //     req.error(new ErrorEvent('Network error'), {
        //         status: 500,
        //         statusText: 'Server Error',
        //     });
    
        //     await Promise.resolve();
    
        //     expect(turnServiceMock.alert).toHaveBeenCalledWith('An unknown error occurred');
        // });
    });

    describe('setUpMovementListeners', () => {
        let findAndSelectPlayerSpy: jasmine.Spy;
    
        beforeEach(() => {
            playerMovementServiceMock.movePlayer.and.returnValue(Promise.resolve());

            findAndSelectPlayerSpy = spyOn(service as any, 'findAndSelectPlayer');

            (service as any).setUpMovementListeners();
        });
    
        it('should set _isMoving to true when PlayerStartedMoving event is triggered', () => {
            const playerStartedMovingCallback = socketServiceMock.on.calls.argsFor(0)[1];
            playerStartedMovingCallback({});
    
            expect(service['_isMoving']).toBeTrue();
        });
    
        it('should call movePlayer and update _canStillMove when PlayerNextPosition event is triggered', async () => {
            const mockPlayer = { id: 'player1', stats: { speed: 1 } as Stats } as Player;
            const mockNextPosition: Position = { x: 1, y: 1 };
            const mockData: PlayerNextPosition = { player: mockPlayer, nextPosition: mockNextPosition };

            const playerNextPositionCallback = socketServiceMock.on.calls.argsFor(1)[1];
            playerNextPositionCallback(mockData);

            expect(playerMovementServiceMock.movePlayer).toHaveBeenCalledWith(service['_gridSubject'], mockPlayer, mockNextPosition);

            await Promise.resolve();

            expect(service['_canStillMove'].value).toBeTrue();
        });
    
        it('should set _isMoving to false and call findAndSelectPlayer when PlayerStoppedMoving event is triggered and it is the player\'s turn', () => {
            turnServiceMock.isMyTurn.and.returnValue(true);

            const playerStoppedMovingCallback = socketServiceMock.on.calls.argsFor(2)[1];
            playerStoppedMovingCallback({});

            expect(service['_isMoving']).toBeFalse();

            expect(findAndSelectPlayerSpy).toHaveBeenCalled();
        });

        it('should not call findAndSelectPlayer when PlayerStoppedMoving event is triggered and it is not the player\'s turn', () => {
            turnServiceMock.isMyTurn.and.returnValue(false);

            const playerStoppedMovingCallback = socketServiceMock.on.calls.argsFor(2)[1];
            playerStoppedMovingCallback({});

            expect(service['_isMoving']).toBeFalse();

            expect(findAndSelectPlayerSpy).not.toHaveBeenCalled();
        });
    });

    describe('findAndSelectPlayer', () => {
        let mockGrid: Grid;
        const mockPlayerId = 'player1';
        const mockPlayer = { id: mockPlayerId, stats: { speed: 2 } as Stats } as Player;
    
        beforeEach(() => {
            mockGrid = JSON.parse(JSON.stringify(GAME_DATA));
            service['_gridSubject'].next(mockGrid);
            Object.defineProperty(turnServiceMock, 'playerId', {
                value: mockPlayerId,
                writable: true,
            });
        });
    
        it('should do nothing if the grid is null or undefined', () => {
            service['_gridSubject'].next(undefined);
            service.findAndSelectPlayer();
    
            expect(service['_selectedPlayer']).toBeUndefined();
            expect(service['_selectedPosition']).toBeUndefined();
        });
    
        it('should call selectPlayer with the correct position if the player is found on the grid', () => {
            mockGrid.board[0][0].player = mockPlayer;
            service['_gridSubject'].next(mockGrid);
    
            const selectPlayerSpy = spyOn(service as any, 'selectPlayer');
            service.findAndSelectPlayer();
    
            expect(selectPlayerSpy).toHaveBeenCalledWith({ x: 0, y: 0 });
        });
    
        it('should do nothing if the player is not found on the grid', () => {
            mockGrid.board.forEach(row => row.forEach(cell => cell.player = undefined));
            service['_gridSubject'].next(mockGrid);
    
            const selectPlayerSpy = spyOn(service as any, 'selectPlayer');
            service.findAndSelectPlayer();
    
            expect(selectPlayerSpy).not.toHaveBeenCalled();
        });
    });
    
    describe('selectPlayer', () => {
        let mockGrid: Grid;
        const mockPlayer = { id: 'player1', stats: { speed: 2 } as Stats } as Player;
        const mockPosition: Position = { x: 0, y: 0 };
    
        beforeEach(() => {
            mockGrid = JSON.parse(JSON.stringify(GAME_DATA));
            service['_gridSubject'].next(mockGrid);
        });
    
        it('should do nothing if the grid is null or undefined', () => {
            service['_gridSubject'].next(undefined);
            service['selectPlayer'](mockPosition);
    
            expect(service['_selectedPlayer']).toBeUndefined();
            expect(service['_selectedPosition']).toBeUndefined();
        });
    
        it('should update the player stats and call getReachableTiles if the cell has a player and no position is selected', () => {
            mockGrid.board[0][0].player = mockPlayer;
            service['_gridSubject'].next(mockGrid);
    
            service['selectPlayer'](mockPosition);
    
            expect(mockGrid.board[0][0].player?.stats?.maxSpeed).toBe(2);
            expect(service['_selectedPlayer']).toEqual(mockPlayer);
            expect(service['_selectedPosition']).toEqual(mockPosition);
            expect(playerMovementServiceMock.getReachableTiles).toHaveBeenCalledWith(service['_gridSubject'], mockPlayer);
        });
    
        it('should reset the player speed to maxSpeed if it is the first move', () => {
            mockGrid.board[0][0].player = mockPlayer;
            service['_gridSubject'].next(mockGrid);
    
            service['isFirstMove'] = true;
    
            service['selectPlayer'](mockPosition);
    
            expect(mockGrid.board[0][0].player?.stats?.speed).toBe(2);
            expect(service['isFirstMove']).toBeFalse();
            expect(playerMovementServiceMock.getReachableTiles).toHaveBeenCalledWith(service['_gridSubject'], mockPlayer);
        });
    
        it('should do nothing if the cell does not have a player', () => {
            mockGrid.board[0][0].player = undefined;
            service['_gridSubject'].next(mockGrid);
    
            service['selectPlayer'](mockPosition);
    
            expect(service['_selectedPlayer']).toBeUndefined();
            expect(service['_selectedPosition']).toBeUndefined();
            expect(playerMovementServiceMock.getReachableTiles).not.toHaveBeenCalled();
        });
    
        it('should do nothing if a position is already selected', () => {
            mockGrid.board[0][0].player = mockPlayer;
            service['_gridSubject'].next(mockGrid);
    
            service['_selectedPosition'] = { x: 1, y: 1 };
    
            service['selectPlayer'](mockPosition);
    
            expect(service['_selectedPlayer']).toBeUndefined();
            expect(service['_selectedPosition']).toEqual({ x: 1, y: 1 });
            expect(playerMovementServiceMock.getReachableTiles).not.toHaveBeenCalled();
        });
    });

    describe('removeStartingPoint', () => {
        let mockGrid: Grid;
        const mockPlayerId = 'player1';
        const mockPlayer = { id: mockPlayerId, startingPoint: { x: 0, y: 0 } } as Player;
    
        beforeEach(() => {
            mockGrid = JSON.parse(JSON.stringify(GAME_DATA));
            service['_gridSubject'].next(mockGrid);
        });
    
        it('should do nothing if playerId is not provided', () => {
            const gridSpy = spyOn(service['_gridSubject'], 'next');
            (service as any).removeStartingPoint('');
    
            expect(gridSpy).not.toHaveBeenCalled();
        });
    
        it('should do nothing if the grid is null or undefined', () => {
            service['_gridSubject'].next(undefined);
            const gridSpy = spyOn(service['_gridSubject'], 'next');
    
            (service as any).removeStartingPoint(mockPlayerId);
    
            expect(gridSpy).not.toHaveBeenCalled();
        });
    
        it('should clear the starting point and remove the player if the player is found and has a starting point', () => {
            mockGrid.board[0][0].player = mockPlayer;
            mockGrid.board[0][0].item = { name: 'Starting Point', description: 'Player starting position' };
            service['_gridSubject'].next(mockGrid);
    
            const gridSpy = spyOn(service['_gridSubject'], 'next');
            (service as any).removeStartingPoint(mockPlayerId);
    
            expect(mockGrid.board[0][0].item.name).toBe('');
            expect(mockGrid.board[0][0].item.description).toBe('');
    
            expect(mockGrid.board[0][0].player).toBeUndefined();
    
            expect(gridSpy).toHaveBeenCalledWith(mockGrid);
        });
    
        it('should do nothing if the player is found but does not have a starting point', () => {
            mockGrid.board[0][0].player = { id: mockPlayerId } as Player;
            service['_gridSubject'].next(mockGrid);
    
            const gridSpy = spyOn(service['_gridSubject'], 'next');
            (service as any).removeStartingPoint(mockPlayerId);
    
            expect(gridSpy).not.toHaveBeenCalled();
        });
    
        it('should do nothing if the player is not found on the grid', () => {
            mockGrid.board.forEach(row => row.forEach(cell => cell.player = undefined));
            service['_gridSubject'].next(mockGrid);
    
            const gridSpy = spyOn(service['_gridSubject'], 'next');
            (service as any).removeStartingPoint(mockPlayerId);
    
            expect(gridSpy).not.toHaveBeenCalled();
        });
    });

    describe('setLogicListeners', () => {
        let blockPlayingSubject: BehaviorSubject<boolean>;
        let quittingPlayerIdSubject: Subject<string>;
    
        beforeEach(() => {
            blockPlayingSubject = new BehaviorSubject<boolean>(false);
            Object.defineProperty(turnServiceMock, 'blockPlaying', {
                value: blockPlayingSubject,
                writable: true,
            });
    
            quittingPlayerIdSubject = new Subject<string>();
            turnServiceMock.getQuittingPlayerId.and.returnValue(quittingPlayerIdSubject);
    
            spyOn(service as any, 'findAndSelectPlayer');
            spyOn(service as any, 'deselectPlayer');
            spyOn(service as any, 'removeStartingPoint');
    
            (service as any).setLogicListeners();
        });
    
        it('should set isFirstMove and call findAndSelectPlayer when blockPlaying emits false and it is the player\'s turn', () => {
            turnServiceMock.isMyTurn.and.returnValue(true);
    
            blockPlayingSubject.next(false);
    
            expect(service['isFirstMove']).toBeTrue();
    
            expect((service as any).findAndSelectPlayer).toHaveBeenCalled();
        });
    
        it('should call deselectPlayer when blockPlaying emits true and the player is not moving', () => {
            service['_isMoving'] = false;
    
            blockPlayingSubject.next(true);
    
            expect((service as any).deselectPlayer).toHaveBeenCalled();
        });
    
        it('should not call deselectPlayer when blockPlaying emits true and the player is moving', () => {
            service['_isMoving'] = true;
    
            blockPlayingSubject.next(true);
    
            expect((service as any).deselectPlayer).not.toHaveBeenCalled();
        });
    
        it('should update _isDebug when the ToggleDebug event is triggered', () => {
            const mockResponse: DebugResponse = { isDebug: true };
    
            const toggleDebugCallback = socketServiceMock.on.calls.argsFor(0)[1];
            toggleDebugCallback(mockResponse);
    
            expect(service['_isDebug']).toBeTrue();
        });
    
        it('should call removeStartingPoint when a player quits', () => {
            const mockPlayerId = 'player1';
    
            quittingPlayerIdSubject.next(mockPlayerId);
    
            expect((service as any).removeStartingPoint).toHaveBeenCalledWith(mockPlayerId);
        });
    });
});
