// import { TestBed } from '@angular/core/testing';
// import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
// import { Router } from '@angular/router';
// import { ActiveGridService } from './active-grid.service';
// import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
// import { SocketService } from '@app/services/socket/socket.service';
// import { TurnService } from '@app/services/turn/turn-service';
// import { Position } from '@common/types';
// import { Grid, Player, Path } from '@common/interfaces';
// import { provideHttpClient } from '@angular/common/http';
// import { GAME_DATA, MOCK_PLAYERS } from '@common/constants.spec';
// import { ActiveClick } from '@app/interfaces/active-grid-interfaces';
// import { BehaviorSubject, Subject} from 'rxjs';
// import { ActiveGameEvents } from '@common/gateway-events';
// import { environment } from 'src/environments/environment';

// fdescribe('ActiveGridService', () => {
//     let service: ActiveGridService;
//     let httpMock: HttpTestingController;
//     let playerMovementService: jasmine.SpyObj<PlayerMovementService>;
//     let socketService: jasmine.SpyObj<SocketService>;
//     let turnService: jasmine.SpyObj<TurnService>;
//     // let router: jasmine.SpyObj<Router>;

//     // Mock BehaviorSubjects
//     let mockGridSubject: BehaviorSubject<Grid | undefined>;
//     let mockCanStillMoveSubject: BehaviorSubject<boolean>;

//     const mockGrid: Grid = GAME_DATA as Grid;
//     const mockPlayer: Player = MOCK_PLAYERS[0];

//     // Helper function to create an ActiveClick object
//     function createActiveClick(grid: Grid, position: Position, button: number): ActiveClick {
//         const mockMouseEvent = {
//             button, // 0 for left-click, 2 for right-click
//             altKey: false,
//             buttons: button === 0 ? 1 : 2, // 1 for left-click, 2 for right-click
//             clientX: 0,
//             clientY: 0,
//             ctrlKey: false,
//             metaKey: false,
//             shiftKey: false,
//             // Add other required properties as needed
//         } as unknown as MouseEvent; // Cast to MouseEvent

//         return {
//             grid,
//             position,
//             event: mockMouseEvent,
//         };
//     }

//     beforeEach(() => {
//         // Initialize mock BehaviorSubjects
//         mockGridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
//         mockCanStillMoveSubject = new BehaviorSubject<boolean>(true);

//         const playerMovementServiceSpy = jasmine.createSpyObj('PlayerMovementService', [
//             'getReachableTiles',
//             'getShortestPath',
//             'movePlayer',
//             'isValidMove',
//             'getIsIceAdjacent',
//         ]);

//         const socketServiceSpy = jasmine.createSpyObj('SocketService', ['sendMessage', 'on', 'off', 'disconnect']);
//         const turnServiceSpy = jasmine.createSpyObj('TurnService', ['init', 'blockPlaying', 'getQuittingPlayerId', 'ngOnDestroy', 'alert']);
//         const routerSpy = jasmine.createSpyObj('Router', ['navigate', 'getCurrentNavigation']);

//         TestBed.configureTestingModule({
//             imports: [],
//             providers: [
//                 ActiveGridService,
//                 provideHttpClient(),
//                 provideHttpClientTesting(),
//                 { provide: PlayerMovementService, useValue: playerMovementServiceSpy },
//                 { provide: SocketService, useValue: socketServiceSpy },
//                 { provide: TurnService, useValue: turnServiceSpy },
//                 { provide: Router, useValue: routerSpy },
//             ],
//         });

//         service = TestBed.inject(ActiveGridService);
//         httpMock = TestBed.inject(HttpTestingController);
//         playerMovementService = TestBed.inject(PlayerMovementService) as jasmine.SpyObj<PlayerMovementService>;
//         socketService = TestBed.inject(SocketService) as jasmine.SpyObj<SocketService>;
//         turnService = TestBed.inject(TurnService) as jasmine.SpyObj<TurnService>;
//         // router = TestBed.inject(Router) as jasmine.SpyObj<Router>;

//         // Mock BehaviorSubjects in the service
//         service['_gridSubject'] = mockGridSubject;
//         service['_canStillMove'] = mockCanStillMoveSubject;

//         // Reset service state before each test
//         service['_selectedPlayer'] = undefined;
//         service['_isDebug'] = false;
//         service['_roomId'] = 'test-room'; // Set a default room ID if needed
//     });

//     afterEach(() => {
//         httpMock.verify();
//     });

//     it('should be created', () => {
//         expect(service).toBeTruthy();
//     });

//     describe('ActiveGridService Properties', () => {
//     it('should initialize properties correctly', () => {
//         expect(service['_roomId']).toBeDefined();
//         expect(service['_destroy$']).toBeInstanceOf(Subject);
//         expect(service['_gridSubject']).toBeInstanceOf(BehaviorSubject);
//         expect(service['_grid$']).toBeDefined();
//         expect(service['_selectedPosition']).toBeUndefined();
//         expect(service['_selectedPlayer']).toBeUndefined();
//         expect(service['_isMoving']).toBeUndefined();
//         expect(service['isFirstMove']).toBeTrue();
//         expect(service['_isDebug']).toBeFalse();
//         expect(service['_canStillMove']).toBeInstanceOf(BehaviorSubject);
//         expect(service['apiUrl']).toBe(environment.serverUrl + '/game/start');
//     });

//     it('should return correct values for getters', () => {
//         service['_isMoving'] = true;
//         service['_selectedPlayer'] = mockPlayer;
//         service['_isDebug'] = true;
//         service['_canStillMove'].next(false);

//         expect(service.isMoving).toBeTrue();
//         expect(service.selectedPlayer).toEqual(mockPlayer);
//         expect(service.grid$).toBeDefined();
//         expect(service.gridSubject).toBeDefined();
//         expect(service.isDebug).toBeTrue();
//         expect(service.canStillMove.value).toBeFalse();
//     });

//     it('should set isDebug correctly', () => {
//         service.isDebug = true;
//         expect(service['_isDebug']).toBeTrue();
//     });
// });

//     describe('handleClick', () => {
//         it('should select player on left click if player is selectable', () => {
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));
//             gridClone.board[0][0].player = mockPlayer; // Ensure player is at position (0, 0)
//             service['_gridSubject'].next(gridClone); // Update the grid subject with the cloned grid

//             const activeClick = createActiveClick(gridClone, { x: 0, y: 0 }, 0); // Left-click
//             const isCurrentTurn = () => true;

//             service.handleClick(activeClick, isCurrentTurn);

//             expect(service.selectedPlayer).toEqual(mockPlayer);
//         });

//         it('should move player on left click if player is selected', () => {
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));
//             const activeClick = createActiveClick(gridClone, { x: 1, y: 0 }, 0); // Left-click
//             const isCurrentTurn = () => true;

//             service['_selectedPlayer'] = mockPlayer;
//             service['_selectedPosition'] = { x: 0, y: 0 }; // Ensure selected position is set

//             const mockPath: Path = { positions: [{ x: 1, y: 0 }], cost: 1, turns: 0 };
//             playerMovementService.getShortestPath.and.returnValue(mockPath);

//             service.handleClick(activeClick, isCurrentTurn);

//             expect(playerMovementService.getShortestPath).toHaveBeenCalledWith(service.gridSubject, mockPlayer, { x: 1, y: 0 });
//             expect(socketService.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.MovePlayer, {
//                 roomId: service['_roomId'],
//                 grid: gridClone,
//                 player: mockPlayer,
//                 path: mockPath,
//             });
//         });

//         it('should return player or tile on right click in debug mode', () => {
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));
//             gridClone.board[0][0].player = mockPlayer;

//             const activeClick = createActiveClick(gridClone, { x: 0, y: 0 }, 2); 
//             const isCurrentTurn = () => true;

//             service['_isDebug'] = true;

//             const result = service.handleClick(activeClick, isCurrentTurn);
//             expect(result).toEqual(mockPlayer);
//         });
//     });

//     describe('handleHovered', () => {
//         it('should set highlighted path when player is selected and not moving', () => {
//             const position = { x: 1, y: 0 };
//             service['_selectedPlayer'] = mockPlayer;
//             service['_isMoving'] = false;

//             const mockPath: Path = { positions: [position], cost: 1, turns: 0 };
//             playerMovementService.getShortestPath.and.returnValue(mockPath);

//             service.handleHovered(position);

//             expect(playerMovementService.getShortestPath).toHaveBeenCalledWith(service.gridSubject, mockPlayer, position);
//             expect(playerMovementService.highlightedPath).toEqual(mockPath);
//         });

//         it('should not set highlighted path when player is not selected', () => {
//             const position = { x: 1, y: 0 };
//             service['_selectedPlayer'] = undefined;

//             service.handleHovered(position);

//             expect(playerMovementService.getShortestPath).not.toHaveBeenCalled();
//         });

//         it('should not set highlighted path when player is moving', () => {
//             const position = { x: 1, y: 0 };
//             service['_selectedPlayer'] = mockPlayer;
//             service['_isMoving'] = true;

//             service.handleHovered(position);

//             expect(playerMovementService.getShortestPath).not.toHaveBeenCalled();
//         });
//     });

//     describe('handleUnhovered', () => {
//         it('should clear highlighted path when not moving', () => {
//             // Set up the test
//             service['_isMoving'] = false; // Ensure player is not moving
//             playerMovementService.highlightedPath = { positions: [{ x: 1, y: 0 }], cost: 1, turns: 0 }; // Initialize highlighted path

//             // Create a mock MouseEvent
//             const mockMouseEvent = {
//                 button: 0,
//                 altKey: false,
//                 buttons: 1,
//                 clientX: 0,
//                 clientY: 0,
//                 ctrlKey: false,
//                 metaKey: false,
//                 shiftKey: false,
//             } as unknown as MouseEvent;

//             // Call the method under test
//             service.handleUnhovered(mockMouseEvent);

//             // Verify that the highlightedPath is cleared
//             expect(playerMovementService.highlightedPath).toEqual({ positions: [], cost: 0, turns: 0 });
//         });

//         it('should not clear highlighted path when moving', () => {
//             service['_isMoving'] = true;
//             playerMovementService.highlightedPath = { positions: [{ x: 1, y: 0 }], cost: 1, turns: 0 };

//             service.handleUnhovered();

//             expect(playerMovementService.highlightedPath).toEqual({ positions: [{ x: 1, y: 0 }], cost: 1, turns: 0 });
//         });
//     });

//     describe('getReachableTile', () => {
//         it('should return reachable tile if found', () => {
//             const position = { x: 1, y: 0 };
//             playerMovementService.reachableTiles = [position];

//             const result = service.getReachableTile(position);

//             expect(result).toEqual(position);
//         });

//         it('should return undefined if reachable tile is not found', () => {
//             const position = { x: 1, y: 0 };
//             playerMovementService.reachableTiles = [];

//             const result = service.getReachableTile(position);

//             expect(result).toBeUndefined();
//         });
//     });

//     describe('getHighlightedTile', () => {
//         it('should return highlighted tile if found', () => {
//             const position = { x: 1, y: 0 };
//             playerMovementService.highlightedPath = { positions: [position], cost: 1, turns: 0 };

//             const result = service.getHighlightedTile(position);

//             expect(result).toEqual(position);
//         });

//         it('should return undefined if highlighted tile is not found', () => {
//             const position = { x: 1, y: 0 };
//             playerMovementService.highlightedPath = { positions: [], cost: 0, turns: 0 };

//             const result = service.getHighlightedTile(position);

//             expect(result).toBeUndefined();
//         });
//     });

//     describe('getIsIceAdjacent', () => {
//         it('should return whether ice is adjacent', () => {
//             const position = { x: 1, y: 0 };

//             // Mock the read-only property `playerLastPosition` in the TurnService
//             Object.defineProperty(turnService, 'playerLastPosition', {
//                 get: () => position,
//             });

//             // Mock the return value of `getIsIceAdjacent` in the PlayerMovementService
//             playerMovementService.getIsIceAdjacent.and.returnValue(true);

//             // Call the method under test
//             const result = service.getIsIceAdjacent();

//             // Assertions
//             expect(result).toBeTrue();
//             expect(playerMovementService.getIsIceAdjacent).toHaveBeenCalledWith(service.gridSubject, position);
//         });
//     });

//     describe('deselectPlayer', () => {
//         it('should deselect player and clear reachable tiles and highlighted path', () => {
//             service['_selectedPlayer'] = mockPlayer;
//             service['_selectedPosition'] = { x: 0, y: 0 };
//             playerMovementService.reachableTiles = [{ x: 0, y: 0 }];
//             playerMovementService.highlightedPath = { positions: [{ x: 0, y: 0 }], cost: 1, turns: 0 };

//             service.deselectPlayer();

//             expect(service['_selectedPlayer']).toBeUndefined();
//             expect(service['_selectedPosition']).toBeUndefined();
//             expect(playerMovementService.reachableTiles).toEqual([]);
//             expect(playerMovementService.highlightedPath).toEqual({ positions: [], cost: 0, turns: 0 });
//         });
//     });

//     describe('isOpposingPlayer', () => {
//         it('should return true if player is opposing', () => {
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));
//             gridClone.board[0][0].player = mockPlayer;
//             service['_gridSubject'].next(gridClone);

//             // Mock the read-only property `playerId` in the TurnService
//             Object.defineProperty(turnService, 'playerId', {
//                 get: () => 'other-player-id', // Mocked value for opposing player
//             });

//             const result = service.isOpposingPlayer({ x: 0, y: 0 });

//             expect(result).toBeTrue();
//         });

//         it('should return false if player is not opposing', () => {
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));
//             gridClone.board[0][0].player = mockPlayer;
//             service['_gridSubject'].next(gridClone);

//             // Mock the read-only property `playerId` in the TurnService
//             Object.defineProperty(turnService, 'playerId', {
//                 get: () => mockPlayer.id, // Mocked value for the same player
//             });

//             const result = service.isOpposingPlayer({ x: 0, y: 0 });

//             expect(result).toBeFalse();
//         });

//         it('should return false if grid is not loaded', () => {
//             service['_gridSubject'].next(undefined);

//             const result = service.isOpposingPlayer({ x: 0, y: 0 });

//             expect(result).toBeFalse();
//         });
//     });

//     describe('selectPlayer', () => {
//         it('should select player and set reachable tiles', () => {
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));
//             gridClone.board[0][0].player = mockPlayer;
//             service['_gridSubject'].next(gridClone);

//             // eslint-disable-next-line @typescript-eslint/no-explicit-any
//             (service as any).selectPlayer({ x: 0, y: 0 });

//             expect(service['_selectedPlayer']).toEqual(mockPlayer);
//             expect(service['_selectedPosition']).toEqual({ x: 0, y: 0 });
//             expect(playerMovementService.getReachableTiles).toHaveBeenCalledWith(service.gridSubject, mockPlayer);
//         });

//         it('should not select player if grid is not loaded', () => {
//             service['_gridSubject'].next(undefined);

//             // eslint-disable-next-line @typescript-eslint/no-explicit-any
//             (service as any).selectPlayer({ x: 0, y: 0 });

//             expect(service['_selectedPlayer']).toBeUndefined();
//             expect(service['_selectedPosition']).toBeUndefined();
//             expect(playerMovementService.getReachableTiles).not.toHaveBeenCalled();
//         });

//         it('should not select player if cell does not contain a player', () => {
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));
//             service['_gridSubject'].next(gridClone);

//             // eslint-disable-next-line @typescript-eslint/no-explicit-any
//             (service as any).selectPlayer({ x: 0, y: 0 });

//             expect(service['_selectedPlayer']).toBeUndefined();
//             expect(service['_selectedPosition']).toBeUndefined();
//             expect(playerMovementService.getReachableTiles).not.toHaveBeenCalled();
//         });

//         it('should not select player if player is already selected', () => {
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));
//             gridClone.board[0][0].player = mockPlayer;
//             service['_gridSubject'].next(gridClone);
//             service['_selectedPlayer'] = mockPlayer;
//             service['_selectedPosition'] = { x: 0, y: 0 };

//             // eslint-disable-next-line @typescript-eslint/no-explicit-any
//             (service as any).selectPlayer({ x: 0, y: 0 });

//             expect(service['_selectedPlayer']).toEqual(mockPlayer);
//             expect(service['_selectedPosition']).toEqual({ x: 0, y: 0 });
//             expect(playerMovementService.getReachableTiles).not.toHaveBeenCalled();
//         });
//     });

//     describe('moveSelectedPlayer', () => {
//         it('should move selected player and send message via socket', () => {
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));
//             service['_gridSubject'].next(gridClone);
//             service['_selectedPlayer'] = mockPlayer;
//             service['_selectedPosition'] = { x: 0, y: 0 };

//             const mockPath: Path = { positions: [{ x: 1, y: 0 }], cost: 1, turns: 0 };

//             // eslint-disable-next-line @typescript-eslint/no-explicit-any
//             (service as any).moveSelectedPlayer(mockPath);

//             expect(socketService.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.MovePlayer, {
//                 roomId: service['_roomId'],
//                 grid: gridClone,
//                 player: mockPlayer,
//                 path: mockPath,
//             });
//             expect(service['_selectedPosition']).toBeUndefined();
//             expect(playerMovementService.reachableTiles).toEqual([]);
//         });

//         it('should not move player if no player is selected', () => {
//             service['_selectedPlayer'] = undefined;

//             // eslint-disable-next-line @typescript-eslint/no-explicit-any
//             (service as any).moveSelectedPlayer({ positions: [], cost: 0, turns: 0 });

//             expect(socketService.sendMessage).not.toHaveBeenCalled();
//         });

//         it('should not move player if grid is not loaded', () => {
//             service['_selectedPlayer'] = mockPlayer;
//             service['_gridSubject'].next(undefined);

//             (service as any).moveSelectedPlayer({ positions: [], cost: 0, turns: 0 });

//             expect(socketService.sendMessage).not.toHaveBeenCalled();
//         });
//     });

//     describe('isPlayerSelectable', () => {
//         it('should return true if player is selectable', () => {
//             const cell = { player: mockPlayer, tile: {} };
//             const isPlayerTurn = true;

//             // eslint-disable-next-line @typescript-eslint/no-explicit-any
//             const result = (service as any).isPlayerSelectable(cell, isPlayerTurn);

//             expect(result).toBeTrue();
//         });

//         it('should return false if player is not selectable', () => {
//             const cell = { player: mockPlayer, tile: {} };
//             const isPlayerTurn = false;

//             // eslint-disable-next-line @typescript-eslint/no-explicit-any
//             const result = (service as any).isPlayerSelectable(cell, isPlayerTurn);

//             expect(result).toBeFalse();
//         });

//         it('should return false if player is already selected', () => {
//             const cell = { player: mockPlayer, tile: {} };
//             const isPlayerTurn = true;
//             service['_selectedPosition'] = { x: 0, y: 0 };

//             const result = (service as any).isPlayerSelectable(cell, isPlayerTurn);

//             expect(result).toBeFalse();
//         });

//         it('should return false if player is moving', () => {
//             const cell = { player: mockPlayer, tile: {} };
//             const isPlayerTurn = true;
//             service['_isMoving'] = true;

//             const result = (service as any).isPlayerSelectable(cell, isPlayerTurn);

//             expect(result).toBeFalse();
//         });
//     });
// });

// //==================================================================================================================================================

// import { TestBed } from '@angular/core/testing';
// import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
// import { RouterTestingModule } from '@angular/router/testing';
// //import { of, Subject } from 'rxjs';
// import { ActiveGridService } from './active-grid.service';
// //import { HttpClient } from '@angular/common/http';
// import { SocketService } from '@app/services/socket/socket.service';
// import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
// import { Router } from '@angular/router';
// import { TurnService } from '@app/services/turn/turn-service';
// import { GAME_DATA, MOCK_PLAYERS } from '@common/constants.spec';
// import { ActiveGameEvents, DebugEvents } from '@common/gateway-events';
// import { Grid, Path, Player} from '@common/interfaces';
// //import { DebugResponse, PlayerNextPosition } from '@common/interfaces';
// import { Position } from '@common/types';
// import { BehaviorSubject } from 'rxjs';

// fdescribe('ActiveGridService', () => {
//     let service: ActiveGridService;
//     let httpMock: HttpTestingController;
//     //let httpClient: HttpClient;
//     let socketServiceMock: jasmine.SpyObj<SocketService>;
//     let playerMovementServiceMock: jasmine.SpyObj<PlayerMovementService>;
//     let routerMock: jasmine.SpyObj<Router>;
//     let turnServiceMock: jasmine.SpyObj<TurnService>;

//     beforeEach(() => {
//         const socketSpy = jasmine.createSpyObj('SocketService', ['sendMessage', 'on', 'off', 'disconnect']);
//         const playerMovementSpy = jasmine.createSpyObj('PlayerMovementService', ['getShortestPath', 'isValidMove', 'getReachableTiles', 'movePlayer']);
//         const routerSpy = jasmine.createSpyObj('Router', ['navigate', 'getCurrentNavigation']);
//         const turnServiceSpy = jasmine.createSpyObj('TurnService', ['init', 'ngOnDestroy', 'alert', 'isMyTurn', 'getQuittingPlayerId']);

//         // Explicitly define blockPlaying as a BehaviorSubject
//         turnServiceSpy.blockPlaying = new BehaviorSubject<boolean>(false);

//         TestBed.configureTestingModule({
//             imports: [HttpClientTestingModule, RouterTestingModule],
//             providers: [
//                 ActiveGridService,
//                 { provide: SocketService, useValue: socketSpy },
//                 { provide: PlayerMovementService, useValue: playerMovementSpy },
//                 { provide: Router, useValue: routerSpy },
//                 { provide: TurnService, useValue: turnServiceSpy },
//             ],
//         });

//         service = TestBed.inject(ActiveGridService);
//         httpMock = TestBed.inject(HttpTestingController);
//         //httpClient = TestBed.inject(HttpClient);
//         socketServiceMock = TestBed.inject(SocketService) as jasmine.SpyObj<SocketService>;
//         playerMovementServiceMock = TestBed.inject(PlayerMovementService) as jasmine.SpyObj<PlayerMovementService>;
//         routerMock = TestBed.inject(Router) as jasmine.SpyObj<Router>;
//         turnServiceMock = TestBed.inject(TurnService) as jasmine.SpyObj<TurnService>;
//     });
//     afterEach(() => {
//         httpMock.verify();
//     });

//     it('should be created', () => {
//         expect(service).toBeTruthy();
//     });

//     it('should load grid and set up listeners', () => {
//         const roomId = 'testRoom';
//         const mockGrid: Grid = GAME_DATA as Grid;

//         // Call loadGrid
//         service.loadGrid(roomId);

//         // Verify that the HTTP request was made
//         const req = httpMock.expectOne(service['apiUrl']);
//         expect(req.request.method).toBe('POST');
//         req.flush(mockGrid);

//         // Verify that the grid was updated
//         expect(service['_gridSubject'].value).toEqual(mockGrid);

//         // Verify that the listeners were set up
//         expect(socketServiceMock.on).toHaveBeenCalledWith(DebugEvents.ToggleDebug, jasmine.any(Function));
//         expect(turnServiceMock.getQuittingPlayerId).toHaveBeenCalled();
//         expect(turnServiceMock.blockPlaying.pipe).toBeDefined();
//     });

//     it('should handle click events correctly', () => {
//         const mockGrid: Grid = GAME_DATA as Grid;
//         const mockPlayer: Player = MOCK_PLAYERS[0];
//         const mockPosition: Position = { x: 0, y: 0 };
//         const mockPath: Path = { positions: [mockPosition], cost: 0, turns: 0 };

//         service['_gridSubject'].next(mockGrid);
//         service['_selectedPlayer'] = mockPlayer;

//         // Left click (move player)
//         playerMovementServiceMock.getShortestPath.and.returnValue(mockPath);
//         service.handleClick({ grid: mockGrid, position: mockPosition, event: { button: 0 } } as any);

//         expect(playerMovementServiceMock.getShortestPath).toHaveBeenCalledWith(service['_gridSubject'], mockPlayer, mockPosition);
//         expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.MovePlayer, {
//             roomId: service['_roomId'],
//             grid: mockGrid,
//             player: mockPlayer,
//             path: mockPath,
//         });

//         // Right click (debug mode)
//         service['_isDebug'] = true;
//         playerMovementServiceMock.isValidMove.and.returnValue(true);
//         service.handleClick({ grid: mockGrid, position: mockPosition, event: { button: 2, stopPropagation: jasmine.createSpy() } } as any);

//         expect(playerMovementServiceMock.isValidMove).toHaveBeenCalledWith(service['_gridSubject'], mockPosition);
//         expect(socketServiceMock.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.MovePlayer, {
//             roomId: service['_roomId'],
//             grid: mockGrid,
//             player: mockPlayer,
//             path: mockPath,
//         });
//     });

//     it('should handle hover events correctly', () => {
//         const mockGrid: Grid = GAME_DATA as Grid;
//         const mockPlayer: Player = MOCK_PLAYERS[0];
//         const mockPosition: Position = { x: 0, y: 0 };
//         const mockPath: Path = { positions: [mockPosition], cost: 0, turns: 0 };

//         service['_gridSubject'].next(mockGrid);
//         service['_selectedPlayer'] = mockPlayer;
//         playerMovementServiceMock.getShortestPath.and.returnValue(mockPath);

//         service.handleHovered(mockPosition);
//         expect(playerMovementServiceMock.getShortestPath).toHaveBeenCalledWith(service['_gridSubject'], mockPlayer, mockPosition);
//         expect(playerMovementServiceMock.highlightedPath).toEqual(mockPath);

//         service.handleUnhovered();
//         expect(playerMovementServiceMock.highlightedPath).toEqual({ positions: [], cost: 0, turns: 0 });
//     });

//     it('should deselect player correctly', () => {
//         const mockPlayer: Player = MOCK_PLAYERS[0];
//         service['_selectedPlayer'] = mockPlayer;
//         service['_selectedPosition'] = { x: 0, y: 0 };

//         service.deselectPlayer();
//         expect(service['_selectedPlayer']).toBeUndefined();
//         expect(service['_selectedPosition']).toBeUndefined();
//         expect(playerMovementServiceMock.reachableTiles).toEqual([]);
//         expect(playerMovementServiceMock.highlightedPath).toEqual({ positions: [], cost: 0, turns: 0 });
//     });

//     it('should reset the service correctly', () => {
//         const mockGrid: Grid = GAME_DATA as Grid;
//         service['_gridSubject'].next(mockGrid);
//         service['_selectedPlayer'] = MOCK_PLAYERS[0];
//         service['_selectedPosition'] = { x: 0, y: 0 };

//         routerMock.getCurrentNavigation.and.returnValue({ finalUrl: { toString: () => '/loading/' } } as any);

//         service.reset();
//         expect(service['_gridSubject'].value).toBeUndefined();
//         expect(service['_selectedPlayer']).toBeUndefined();
//         expect(service['_selectedPosition']).toBeUndefined();
//         expect(socketServiceMock.disconnect).toHaveBeenCalled();
//         expect(turnServiceMock.ngOnDestroy).toHaveBeenCalled();
//     });

//     xit('should set up logic listeners correctly', () => {
//         const mockGrid: Grid = GAME_DATA as Grid;
//         service['_gridSubject'].next(mockGrid);

//         // Simulate a change in blockPlaying
//         (turnServiceMock.blockPlaying as BehaviorSubject<boolean>).next(true);

//         // Verify that the logic listeners are set up correctly
//         expect(socketServiceMock.on).toHaveBeenCalledWith(DebugEvents.ToggleDebug, jasmine.any(Function));
//         expect(turnServiceMock.getQuittingPlayerId).toHaveBeenCalled();
//     });

//     it('should remove listeners on destroy', () => {
//         service.ngOnDestroy();
//         expect(socketServiceMock.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerStartedMoving);
//         expect(socketServiceMock.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerNextPosition);
//         expect(socketServiceMock.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerStoppedMoving);
//         expect(socketServiceMock.off).toHaveBeenCalledWith(DebugEvents.ToggleDebug);
//     });
// });

//=====================================================================================================================================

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
import { Grid, Path, Player, PlayerNextPosition, Stats } from '@common/interfaces';
import { Position } from '@common/types';
import { BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators'; // Import the take operator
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

        // Mock blockPlaying as a BehaviorSubject
        turnServiceSpy.blockPlaying = new BehaviorSubject<boolean>(false);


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


//     xit('should set up logic listeners correctly', () => {
//     const mockGrid: Grid = GAME_DATA as Grid;
//     service['_gridSubject'].next(mockGrid);

//     // Spy on the blockPlaying pipe
//     console.log('turnServiceMock.blockPlaying before pipe call' ,turnServiceMock.blockPlaying);
//     const blockPlayingPipeSpy = spyOn(turnServiceMock.blockPlaying, 'pipe').and.callThrough();

//     // Call setLogicListeners
//     (service as any).setLogicListeners();

//     // Verify that blockPlaying.pipe was called
//     expect(blockPlayingPipeSpy).toHaveBeenCalled(); 
//     });

//     xit('should load grid and set up listeners', () => {
//         const roomId = 'testRoom';
//         const mockGrid: Grid = GAME_DATA as Grid;

//         // Call loadGrid
//         service.loadGrid(roomId);

//         // Verify that the HTTP request was made
//         const req = httpMock.expectOne(service['apiUrl']);
//         expect(req.request.method).toBe('POST');
//         req.flush(mockGrid);

//         // Verify that the grid was updated
//         expect(service['_gridSubject'].value).toEqual(mockGrid);

//         // Verify that the listeners were set up
//         expect(socketServiceMock.on).toHaveBeenCalledWith(DebugEvents.ToggleDebug, jasmine.any(Function));
//         expect(turnServiceMock.getQuittingPlayerId).toHaveBeenCalled();
//         expect(turnServiceMock.blockPlaying.pipe).toBeDefined();
//     });

//     xit('should load grid and set up listeners', () => {
//     const roomId = 'testRoom';
//     const mockGrid: Grid = GAME_DATA as Grid;

//     // Call loadGrid
//     service.loadGrid(roomId);

//     // Verify that the HTTP request was made
//     const req = httpMock.expectOne(service['apiUrl']);
//     expect(req.request.method).toBe('POST');
//     expect(req.request.body).toEqual({ roomId });

//     // Respond with mock grid data
//     req.flush(mockGrid);

//     // Verify that the grid was updated
//     expect(service['_gridSubject'].value).toEqual(mockGrid);

//     // Verify that the listeners were set up
//     expect(socketServiceMock.on).toHaveBeenCalledWith(DebugEvents.ToggleDebug, jasmine.any(Function));
//     expect(turnServiceMock.getQuittingPlayerId).toHaveBeenCalled();
//     expect(turnServiceMock.blockPlaying.pipe).toBeDefined();

//     // Verify that movement listeners were set up
//     expect(socketServiceMock.on).toHaveBeenCalledWith(ActiveGameEvents.PlayerStartedMoving, jasmine.any(Function));
//     expect(socketServiceMock.on).toHaveBeenCalledWith(ActiveGameEvents.PlayerNextPosition, jasmine.any(Function));
//     expect(socketServiceMock.on).toHaveBeenCalledWith(ActiveGameEvents.PlayerStoppedMoving, jasmine.any(Function));
// });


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

    // describe('removeStartingPoint', () => {
    //     it('should remove the starting point of the player and update the grid', () => {
    //         const playerId = mockPlayer.id;
    //         mockGrid.board[0][0].player = mockPlayer;
    //         service['_gridSubject'].next(mockGrid);
    //         (service as any).removeStartingPoint(playerId);
    //         expect(mockGrid.board[0][0].item.name).toBe('');
    //         expect(mockGrid.board[0][0].item.description).toBe('');
    //         expect(mockGrid.board[0][0].player).toEqual(mockPlayer);
    //         expect(service['_gridSubject'].value).toEqual(mockGrid);
    //     });

    //     it('should do nothing if the playerId is not provided', () => {
    //         const playerId = '';
    //         service['_gridSubject'].next(mockGrid);
    //         (service as any).removeStartingPoint(playerId);
    //         expect(service['_gridSubject'].value).toEqual(mockGrid);
    //     });

    //     it('should do nothing if the grid is not loaded', () => {
    //         const playerId = 'player1';
    //         service['_gridSubject'].next(undefined);
    //         (service as any).removeStartingPoint(playerId);
    //         expect(service['_gridSubject'].value).toBeUndefined();
    //     });
    // });

    describe('removeStartingPoint', () => {
        const playerId = mockPlayer.id;
    
        beforeEach(() => {
            // Reset the mock grid before each test
            mockGrid = JSON.parse(JSON.stringify(GAME_DATA)); // Deep copy to avoid mutation between tests
        });
    
        it('should clear the starting point if the cell contains a matching player with a starting point', () => {
            // Set the player and starting point in the mock grid
            mockPlayer.startingPoint = { x: 0, y: 0 }; // Add starting point to the player
            mockGrid.board[0][0].player = mockPlayer;
    
            // Mock the gridSubject value
            service['_gridSubject'].next(mockGrid);
    
            // Call removeStartingPoint
            (service as any).removeStartingPoint(playerId);
    
            // Verify that the starting point item's name and description are cleared
            expect(mockGrid.board[0][0].item.name).toBe('');
            expect(mockGrid.board[0][0].item.description).toBe('');
    
            // Verify that the player is removed from the grid
            expect(mockGrid.board[0][0].player).toBeUndefined();
    
            // Verify that the gridSubject is updated
            expect(service['_gridSubject'].value).toEqual(mockGrid);
        });
    
        it('should do nothing if the cell contains a matching player but no starting point', () => {
            // Add the player to the grid at position (0, 0) without a starting point
            mockGrid.board[0][0].player = mockPlayer;
    
            // Mock the gridSubject value
            service['_gridSubject'].next(mockGrid);
    
            // Call removeStartingPoint
            (service as any).removeStartingPoint(playerId);
    
            // Verify that the starting point item's name and description are NOT cleared
            expect(mockGrid.board[0][0].item.name).not.toBe('');
            expect(mockGrid.board[0][0].item.description).not.toBe('');
    
            // Verify that the player is NOT removed from the grid
            expect(mockGrid.board[0][0].player).toEqual(mockPlayer);
    
            // Verify that the gridSubject is NOT updated
            expect(service['_gridSubject'].value).toEqual(mockGrid);
        });
    
        it('should do nothing if the playerId does not match any player on the grid', () => {
            // Add a different player to the grid at position (0, 0)
            const otherPlayer = { ...mockPlayer, id: 'other-player-id' };
            mockGrid.board[0][0].player = otherPlayer;
    
            // Mock the gridSubject value
            service['_gridSubject'].next(mockGrid);
    
            // Call removeStartingPoint
            (service as any).removeStartingPoint(playerId);
    
            // Verify that the starting point item's name and description are NOT cleared
            expect(mockGrid.board[0][0].item.name).not.toBe('');
            expect(mockGrid.board[0][0].item.description).not.toBe('');
    
            // Verify that the player is NOT removed from the grid
            expect(mockGrid.board[0][0].player).toEqual(otherPlayer);
    
            // Verify that the gridSubject is NOT updated
            expect(service['_gridSubject'].value).toEqual(mockGrid);
        });
    });

    describe('loadGrid', () => {
        let alertSpy: jasmine.Spy;
    
        beforeEach(() => {
            alertSpy = spyOn(turnServiceMock, 'alert');
        });
    
        it('should navigate to home and alert when roomId is empty', async () => {
            routerMock.navigate.and.returnValue(Promise.resolve(true));
    
            service.loadGrid('');
    
            await Promise.resolve();
    
            expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
            expect(alertSpy).toHaveBeenCalledWith('Vous avez quitter la partie');
        });
    
        it('should load grid and set up listeners when roomId is valid', () => {
            const mockGridData: Grid = mockGrid;
            const setUpMovementListenersSpy = spyOn(service as any, 'setUpMovementListeners');
            const setLogicListenersSpy = spyOn(service as any, 'setLogicListeners');
    
            service.loadGrid('valid-room-id');
    
            const req = httpMock.expectOne(service['apiUrl']);
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual({ roomId: 'valid-room-id' });
    
            req.flush(mockGridData);
    
            expect(service['_gridSubject'].value).toEqual(mockGridData);
            expect(setUpMovementListenersSpy).toHaveBeenCalled();
            expect(setLogicListenersSpy).toHaveBeenCalled();
        });
    
        it('should handle error and navigate to home with error alert when HTTP request fails', () => {
            const errorMessage = 'Error loading grid';
            const resetSpy = spyOn(service, 'reset');
    
            service.loadGrid('valid-room-id');
    
            const req = httpMock.expectOne(service['apiUrl']);
            req.error(new ErrorEvent('Network error'), { status: 500, statusText: 'Server Error' });
    
            expect(socketServiceMock.disconnect).toHaveBeenCalled();
            expect(resetSpy).toHaveBeenCalled();
            expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
            expect(alertSpy).toHaveBeenCalledWith(errorMessage);
        });
    });

    describe('setUpMovementListeners', () => {
        let movePlayerSpy: jasmine.Spy;
        let findAndSelectPlayerSpy: jasmine.Spy;
    
        beforeEach(() => {
            movePlayerSpy = spyOn(playerMovementServiceMock, 'movePlayer').and.returnValue(Promise.resolve());
    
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
    
            expect(movePlayerSpy).toHaveBeenCalledWith(service['_gridSubject'], mockPlayer, mockNextPosition);
    
            await Promise.resolve();
    
            expect(service['_canStillMove'].value).toBeTrue();
        });
    
        it('should set _isMoving to false and call findAndSelectPlayer when PlayerStoppedMoving event is triggered and it is the player\'s turn', () => {
            spyOn(turnServiceMock, 'isMyTurn').and.returnValue(true);
    
            const playerStoppedMovingCallback = socketServiceMock.on.calls.argsFor(2)[1];
            playerStoppedMovingCallback({});
    
            expect(service['_isMoving']).toBeFalse();
    
            expect(findAndSelectPlayerSpy).toHaveBeenCalled();
        });
    
        it('should not call findAndSelectPlayer when PlayerStoppedMoving event is triggered and it is not the player\'s turn', () => {
            spyOn(turnServiceMock, 'isMyTurn').and.returnValue(false);
    
            const playerStoppedMovingCallback = socketServiceMock.on.calls.argsFor(2)[1];
            playerStoppedMovingCallback({});
    
            expect(service['_isMoving']).toBeFalse();
    
            expect(findAndSelectPlayerSpy).not.toHaveBeenCalled();
        });
    });
});