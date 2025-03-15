// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
// import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
// import { PlayerService } from '@app/services/player/player.service';
// import { TileTypes } from '@common/enums';
// import { BoardCell, Grid, ItemCell } from '@common/interfaces';
// import { of } from 'rxjs';
// import { ActiveGridComponent } from './active-grid.component';
// import { Position } from '@common/types';
//
// const MOCK_PLAYER = {
//     id: 'player1',
//     name: 'Test Player',
//     avatar: 'warrior',
//     lastDirection: 'right',
// };
//
// const MOCK_ITEM: ItemCell = {
//     name: 'Test Item',
//     description: '',
// };
//
// const MOCK_GRID: Grid = {
//     _id: 'mock-grid-id',
//     name: 'Test Grid',
//     description: 'A mock grid for testing purposes',
//     gameMode: 'Standard',
//     isHidden: false,
//     gridSize: 5,
//     imagePayload: '',
//     lastModified: new Date().toISOString(),
//     board: createMockBoard(5),
// };
//
// function createMockBoard(size: number): BoardCell[][] {
//     return Array.from({ length: size }, (_, rowIndex) =>
//         Array.from(
//             { length: size },
//             (_, colIndex) =>
//                 ({
//                     tile: getRandomTile(),
//                     item: MOCK_ITEM,
//                     position: { x: rowIndex, y: colIndex },
//                     player: rowIndex === 2 && colIndex === 2 ? MOCK_PLAYER : null,
//                 }) as BoardCell,
//         ),
//     );
// }
//
// function getRandomTile(): TileTypes {
//     const tiles = [TileTypes.DEFAULT, TileTypes.WATER, TileTypes.ICE, TileTypes.WALL, TileTypes.OPENED_DOOR, TileTypes.DOOR];
//     return tiles[Math.floor(Math.random() * tiles.length)];
// }
//
// describe('ActiveGridComponent', () => {
//     let component: ActiveGridComponent;
//     let fixture: ComponentFixture<ActiveGridComponent>;
//     let mockActiveGridService: jasmine.SpyObj<ActiveGridService>;
//     let mockPlayerService: jasmine.SpyObj<PlayerService>;
//     let mockPlayerMovementService: jasmine.SpyObj<PlayerMovementService>;
//
//     beforeEach(async () => {
//         mockActiveGridService = jasmine.createSpyObj('ActiveGridService', ['loadGrid', 'handleClick', 'getReachableTile', 'getHighlightedTile'], {
//             grid$: of(null),
//         });
//         mockPlayerService = jasmine.createSpyObj('PlayerService', ['player'], { roomId: 'test-room', player: { id: 'player1' } });
//         mockPlayerMovementService = jasmine.createSpyObj('PlayerMovementService', ['getShortestPath'], {
//             highlightedPath: { positions: [], cost: 0, turns: 0 },
//         });
//
//         await TestBed.configureTestingModule({
//             imports: [ActiveGridComponent],
//             providers: [
//                 { provide: ActiveGridService, useValue: mockActiveGridService },
//                 { provide: PlayerService, useValue: mockPlayerService },
//                 { provide: PlayerMovementService, useValue: mockPlayerMovementService },
//             ],
//         }).compileComponents();
//     });
//
//     beforeEach(() => {
//         fixture = TestBed.createComponent(ActiveGridComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });
//
//     it('should create the component', () => {
//         expect(component).toBeTruthy();
//     });
//
//     it('should initialize the grid on init', () => {
//         expect(mockActiveGridService.loadGrid).toHaveBeenCalledWith('test-room');
//     });
//
//     it('should update grid when activeGridService emits a new grid', () => {
//         mockActiveGridService.grid$ = of(MOCK_GRID);
//         fixture.detectChanges();
//
//         expect(component.grid).toEqual(MOCK_GRID);
//     });
//
//     it('should emit gridInitialized event when grid is set', () => {
//         spyOn(component.gridInitialized, 'emit');
//
//         mockActiveGridService.grid$ = of(MOCK_GRID);
//         fixture.detectChanges();
//
//         expect(component.gridInitialized.emit).toHaveBeenCalledWith(MOCK_GRID);
//     });
//
//     it('should call handleClick on tile click', () => {
//         const mockEvent = new MouseEvent('click', { button: 0 });
//         const mockPosition: Position = { x: 1, y: 1 };
//         component.tileClick(mockEvent, mockPosition);
//         expect(mockActiveGridService.handleClick).toHaveBeenCalled();
//     });
//
//     it('should return the correct tile image', () => {
//         component['_grid'] = MOCK_GRID;
//
//         expect(component.getTileImage(0, 0)).toBeDefined();
//     });
//
//     it('should return the correct player avatar', () => {
//         component['_grid'] = MOCK_GRID;
//
//         expect(component.getPlayerAvatar(0, 0)).toBeDefined();
//     });
//
//     it('should return empty string if no player is present on the tile', () => {
//         component['_grid'] = MOCK_GRID;
//         expect(component.getPlayerAvatar(0, 0)).toBe('');
//     });
//
//     it('should call getShortestPath when a tile is hovered', () => {
//         component.onTileHovered({ x: 1, y: 1 });
//         expect(mockPlayerMovementService.getShortestPath).toHaveBeenCalled();
//     });
//
//     it('should clear highlighted path on tile unhover', () => {
//         component.onTileUnhovered();
//         expect(mockPlayerMovementService.highlightedPath.positions.length).toBe(0);
//     });
//
//     it('should correctly determine if current user is a player on a tile', () => {
//         component['_grid'] = MOCK_GRID;
//
//         expect(component.isCurrentUserPlayer(0, 0)).toBeTrue();
//     });
//
//     it('should return default direction if player has no lastDirection', () => {
//         component['_grid'] = MOCK_GRID;
//
//         expect(component.getPlayerLastDirection(0, 0)).toBe('right');
//     });
// });
