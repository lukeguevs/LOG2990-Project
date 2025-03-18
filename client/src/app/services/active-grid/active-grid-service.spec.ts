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
// import { BehaviorSubject } from 'rxjs';
// import { ActiveGameEvents } from '@common/gateway-events';

// xdescribe('ActiveGridService', () => {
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

//     describe('handleClick', () => {
//         it('should select player on left click if player is selectable', () => {
//             // Clone the grid to avoid mutating the original
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));
//             gridClone.board[0][0].player = mockPlayer;

//             const activeClick = createActiveClick(gridClone, { x: 0, y: 0 }, 0); // Left-click
//             const isCurrentTurn = () => true;

//             // Call the method under test
//             service.handleClick(activeClick, isCurrentTurn);

//             // Assert that the player was selected
//             expect(service.selectedPlayer).toEqual(mockPlayer);
//         });

//         it('should move player on left click if player is selected', () => {
//             const gridClone: Grid = JSON.parse(JSON.stringify(mockGrid));

//             const activeClick = createActiveClick(gridClone, { x: 1, y: 0 }, 0); 
//             const isCurrentTurn = () => true;

//             service['_selectedPlayer'] = mockPlayer;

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
//             service['_isMoving'] = false;
//             playerMovementService.highlightedPath = { positions: [{ x: 1, y: 0 }], cost: 1, turns: 0 };

//             service.handleUnhovered();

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
