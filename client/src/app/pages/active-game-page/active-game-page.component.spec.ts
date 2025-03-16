// import { TestBed } from '@angular/core/testing';
// import { provideHttpClient } from '@angular/common/http';
// import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
// import { Router } from '@angular/router';
// import { SocketService } from '@app/services/socket/socket.service';
// import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
// import { TurnService } from '@app/services/turn/turn-service';
// import { ActiveGameEvents, DebugEvents } from '@common/gateway-events';
// import { Grid, Path, Player } from '@common/interfaces';
// import { Position } from '@common/types';
// import { BehaviorSubject } from 'rxjs';
// import { environment } from 'src/environments/environment';
// import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
// import { GAME_DATA } from '@common/constants.spec';
//
// describe('ActiveGridService', () => {
//     let service: ActiveGridService;
//     let httpMock: HttpTestingController;
//     let mockSocketService: jasmine.SpyObj<SocketService>;
//     let mockPlayerMovementService: jasmine.SpyObj<PlayerMovementService>;
//     let mockTurnService: jasmine.SpyObj<TurnService>;
//     let mockRouter: jasmine.SpyObj<Router>;
//     let gridSubject: BehaviorSubject<Grid | undefined>;
//
//     const mockGrid: Grid = GAME_DATA as Grid;
//
//     beforeEach(() => {
//         mockSocketService = jasmine.createSpyObj('SocketService', ['sendMessage', 'on', 'off', 'disconnect']);
//         mockPlayerMovementService = jasmine.createSpyObj('PlayerMovementService', [
//             'getShortestPath',
//             'getReachableTiles',
//             'movePlayer',
//             'highlightedPath',
//             'reachableTiles',
//         ]);
//         mockTurnService = jasmine.createSpyObj('TurnService', ['init', 'ngOnDestroy', 'blockPlaying', 'isMyTurn', 'getQuittingPlayerId', 'alert']);
//         mockRouter = jasmine.createSpyObj('Router', ['navigate', 'getCurrentNavigation']);
//
//         // Configure TestBed
//         TestBed.configureTestingModule({
//             providers: [
//                 provideHttpClient(), // Use provideHttpClient
//                 provideHttpClientTesting(), // Use provideHttpClientTesting
//                 ActiveGridService,
//                 { provide: SocketService, useValue: mockSocketService },
//                 { provide: PlayerMovementService, useValue: mockPlayerMovementService },
//                 { provide: TurnService, useValue: mockTurnService },
//                 { provide: Router, useValue: mockRouter },
//             ],
//         });
//
//         // Inject services
//         service = TestBed.inject(ActiveGridService);
//         httpMock = TestBed.inject(HttpTestingController);
//
//         // Initialize grid subject
//         gridSubject = new BehaviorSubject<Grid | undefined>(mockGrid);
//         service['_gridSubject'] = gridSubject;
//     });
//
//     afterEach(() => {
//         httpMock.verify(); // Ensure no outstanding HTTP requests
//     });
//
//     it('should be created', () => {
//         expect(service).toBeTruthy();
//     });
//
//     it('should initialize the turn service on init', () => {
//         service.init();
//         expect(mockTurnService.init).toHaveBeenCalled();
//     });
//
//     it('should reset the service and navigate to home if roomId is empty', () => {
//         service.loadGrid('');
//         expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
//         expect(mockTurnService.alert).toHaveBeenCalledWith('Vous avez quitter la partie');
//     });
//
//     it('should load the grid and set up listeners', () => {
//         const roomId = 'room1';
//         service.loadGrid(roomId);
//
//         const req = httpMock.expectOne(`${environment.serverUrl}/game/start`);
//         expect(req.request.method).toBe('POST');
//         req.flush(mockGrid);
//
//         expect(service['_gridSubject'].value).toEqual(mockGrid);
//         expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.PlayerStartedMoving, jasmine.any(Function));
//         expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.PlayerNextPosition, jasmine.any(Function));
//         expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.PlayerStoppedMoving, jasmine.any(Function));
//     });
//
//     it('should handle click events and select a player', () => {
//         const position: Position = { x: 0, y: 0 };
//         const event = new MouseEvent('click');
//         const grid = mockGrid;
//         const isCurrentTurn = () => true;
//
//         service.handleClick(event, position, grid, isCurrentTurn);
//
//         expect(service['_selectedPlayer']).toEqual(grid.board[position.x][position.y].player);
//         expect(mockPlayerMovementService.getReachableTiles).toHaveBeenCalledWith(gridSubject, grid.board[position.x][position.y].player as Player);
//     });
//
//     it('should handle click events and move a player', () => {
//         const position: Position = { x: 0, y: 0 };
//         const event = new MouseEvent('click');
//         const grid = mockGrid;
//         const isCurrentTurn = () => true;
//
//         // Select the player first
//         service.handleClick(event, position, grid, isCurrentTurn);
//
//         // Move the player
//         const newPosition: Position = { x: 0, y: 1 };
//         const path: Path = { positions: [newPosition], cost: 0, turns: 0 };
//         mockPlayerMovementService.getShortestPath.and.returnValue(path);
//
//         service.handleClick(event, newPosition, grid, isCurrentTurn);
//
//         expect(mockSocketService.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.MovePlayer, {
//             roomId: service['_roomId'],
//             grid,
//             player: service['_selectedPlayer'],
//             path,
//         });
//     });
//
//     it('should handle right-click events in debug mode', () => {
//         const position: Position = { x: 0, y: 1 };
//         const event = new MouseEvent('contextmenu');
//         const grid = mockGrid;
//         const isCurrentTurn = () => true;
//
//         // Enable debug mode
//         service['_isDebug'] = true;
//
//         // Select the player first
//         service.handleClick(new MouseEvent('click'), { x: 0, y: 0 }, grid, isCurrentTurn);
//
//         // Move the player with right-click
//         const path: Path = { positions: [position], cost: 0, turns: 0 };
//         mockPlayerMovementService.isValidMove.and.returnValue(true);
//
//         service.handleClick(event, position, grid, isCurrentTurn);
//
//         expect(mockSocketService.sendMessage).toHaveBeenCalledWith(ActiveGameEvents.MovePlayer, {
//             roomId: service['_roomId'],
//             grid,
//             player: service['_selectedPlayer'],
//             path,
//         });
//     });
//
//     it('should handle hover events', () => {
//         const position: Position = { x: 0, y: 1 };
//         service['_selectedPlayer'] = mockGrid.board[0][0].player;
//
//         service.handleHovered(position);
//
//         expect(mockPlayerMovementService.getShortestPath).toHaveBeenCalledWith(gridSubject, service['_selectedPlayer'] as Player, position);
//     });
//
//     it('should handle unhover events', () => {
//         const event = new MouseEvent('mouseleave');
//         service.handleUnhovered(event);
//
//         expect(mockPlayerMovementService.highlightedPath).toEqual({ positions: [], cost: 0, turns: 0 });
//     });
//
//     it('should return reachable tile', () => {
//         const position: Position = { x: 0, y: 0 };
//         mockPlayerMovementService.reachableTiles = [position];
//
//         expect(service.getReachableTile(position)).toEqual(position);
//     });
//
//     it('should return highlighted tile', () => {
//         const position: Position = { x: 0, y: 0 };
//         mockPlayerMovementService.highlightedPath = { positions: [position], cost: 0, turns: 0 };
//
//         expect(service.getHighlightedTile(position)).toEqual(position);
//     });
//
//     it('should reset the service', () => {
//         service.reset();
//
//         expect(service['_gridSubject'].value).toBeUndefined();
//         expect(mockTurnService.ngOnDestroy).toHaveBeenCalled();
//     });
//
//     it('should remove listeners on destroy', () => {
//         service.ngOnDestroy();
//
//         expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerStartedMoving);
//         expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerNextPosition);
//         expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerStoppedMoving);
//         expect(mockSocketService.off).toHaveBeenCalledWith(DebugEvents.ToggleDebug);
//     });
// });
