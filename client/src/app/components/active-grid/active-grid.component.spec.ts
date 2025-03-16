// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
// import { CombatService } from '@app/services/combat/combat.service';
// import { PlayerService } from '@app/services/player/player.service';
// import { TurnService } from '@app/services/turn/turn-service';
// import { AVATARS } from '@common/avatar';
// import { TILE_IMAGES } from '@common/constants';
// import { GAME_DATA } from '@common/constants.spec';
// import { Directions, TileTypes } from '@common/enums';
// import { Grid, Player } from '@common/interfaces';
// import { Position } from '@common/types';
// import { BehaviorSubject } from 'rxjs';
// import { ActiveGridComponent } from './active-grid.component';
//
// describe('ActiveGridComponent', () => {
//     let component: ActiveGridComponent;
//     let fixture: ComponentFixture<ActiveGridComponent>;
//     let mockActiveGridService: jasmine.SpyObj<ActiveGridService>;
//     let mockPlayerService: jasmine.SpyObj<PlayerService>;
//     let mockCombatService: jasmine.SpyObj<CombatService>;
//     let mockTurnService: jasmine.SpyObj<TurnService>;
//     let gridSubject: BehaviorSubject<Grid | undefined>;
//
//     beforeEach(async () => {
//         gridSubject = new BehaviorSubject<Grid | undefined>(GAME_DATA as Grid);
//         mockActiveGridService = jasmine.createSpyObj('ActiveGridService', [
//             'loadGrid',
//             'reset',
//             'handleClick',
//             'handleHovered',
//             'handleUnhovered',
//             'getReachableTile',
//             'getHighlightedTile'
//         ], {
//             grid$: gridSubject.asObservable()
//         });
//         mockPlayerService = jasmine.createSpyObj('PlayerService', [], { player: { id: 'player1' }, roomId: 'room123' });
//         mockCombatService = jasmine.createSpyObj('CombatService', ['onCombatStarted', 'onCombatUpdate'], { isCombat: false });
//         mockTurnService = jasmine.createSpyObj('TurnService', ['isMyTurn']);
//
//         await TestBed.configureTestingModule({
//             imports: [ActiveGridComponent],
//             providers: [
//                 { provide: ActiveGridService, useValue: mockActiveGridService },
//                 { provide: PlayerService, useValue: mockPlayerService },
//                 { provide: CombatService, useValue: mockCombatService },
//                 { provide: TurnService, useValue: mockTurnService }
//             ]
//         }).compileComponents();
//     });
//
//     beforeEach(() => {
//         fixture = TestBed.createComponent(ActiveGridComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });
//
//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });
//
//     it('should call combat service methods on init', () => {
//         expect(mockCombatService.onCombatStarted).toHaveBeenCalled();
//         expect(mockCombatService.onCombatUpdate).toHaveBeenCalled();
//     });
//
//     it('should load the grid on init', () => {
//         expect(mockActiveGridService.loadGrid).toHaveBeenCalledWith('room123');
//     });
//
//     it('should return true if grid is defined', () => {
//         const testGrid = { gridSize: 10 } as Grid;
//         gridSubject.next(testGrid);
//         fixture.detectChanges();
//
//         expect(component.isDefined()).toBeTruthy();
//     });
//
//     it('should reset the grid on destroy', () => {
//         component.ngOnDestroy();
//         expect(mockActiveGridService.reset).toHaveBeenCalled();
//     });
//
//     it('should handle tile clicks', () => {
//         const event = new MouseEvent('click');
//         const position = { x: 1, y: 1 };
//         component.tileClick(event, position);
//         expect(mockActiveGridService.handleClick).toHaveBeenCalledWith(event, position, component.grid, jasmine.any(Function));
//     });
//
//     it('should prevent default action on right click and call tileClick', () => {
//         const event = new MouseEvent('contextmenu');
//         spyOn(event, 'preventDefault');
//         const position = { x: 1, y: 1 };
//         component.onRightClick(event, position);
//         expect(event.preventDefault).toHaveBeenCalled();
//         expect(mockActiveGridService.handleClick).toHaveBeenCalled();
//     });
//
//     it('should return the correct avatar image if the player has an avatar', () => {
//         const testAvatar = AVATARS[0].name;
//         const testGrid = {
//             board: [[{ player: { avatar: testAvatar } }]],
//             gridSize: 10
//         } as Grid;
//
//         gridSubject.next(testGrid);
//         fixture.detectChanges();
//
//         expect(component.getPlayerAvatar(0, 0)).toBe('assets/avatar_png/archer.png');
//     });
//
//     it('should return default avatar if the player has no avatar', () => {
//         const testGrid = {
//             board: [[{ player: {} }]],
//             gridSize: 10
//         } as Grid;
//
//         gridSubject.next(testGrid);
//         fixture.detectChanges();
//
//         expect(component.getPlayerAvatar(0, 0)).toBe(AVATARS[0].image);
//     });
//
//     it('should return default avatar if no player is on the tile', () => {
//         const testGrid = {
//             board: [[{}]],
//             gridSize: 10
//         } as Grid;
//
//         gridSubject.next(testGrid);
//         fixture.detectChanges();
//
//         expect(component.getPlayerAvatar(0, 0)).toBe(AVATARS[0].image);
//     });
//
//     it('should return default avatar if grid is undefined', () => {
//         gridSubject.next(undefined);
//         fixture.detectChanges();
//
//         expect(component.getPlayerAvatar(0, 0)).toBe(AVATARS[0].image);
//     });
//
//     it('should check if a player is the current user', async () => {
//         const testGrid = {
//             board: [[{ player: { id: 'player1', avatar: 'avatar1' } }]]
//         } as Grid;
//
//         gridSubject.next(testGrid);
//         fixture.detectChanges();
//
//         await fixture.whenStable();
//
//         expect(component.isCurrentUserPlayer(0, 0)).toBeTrue();
//     });
//
//     it('should return the correct tile image', () => {
//         const testGrid = {
//             gridSize: 10,
//             board: [[{ tile: TileTypes.DEFAULT }]],
//         } as Grid;
//
//         gridSubject.next(testGrid);
//         fixture.detectChanges();
//
//         spyOn(TILE_IMAGES, 'get').and.returnValue('./assets/images/ground_tile.png');
//
//         expect(component.getTileImage(0, 0)).toBe('./assets/images/ground_tile.png');
//     });
//
//     it('should return the correct tile size', () => {
//         const testGrid = { gridSize: 10 } as Grid;
//         gridSubject.next(testGrid);
//         fixture.detectChanges();
//         expect(component.getTileSize()).toBe('calc(97vmin / 10)');
//     });
//
//     it('should call handleHovered on tile hover', () => {
//         const position: Position = { x: 1, y: 1 };
//         component.onTileHovered(position);
//         expect(mockActiveGridService.handleHovered).toHaveBeenCalledWith(position);
//     });
//
//     it('should call handleUnhovered on tile unhover', () => {
//         const event = new MouseEvent('mouseleave');
//         component.onTileUnhovered(event);
//         expect(mockActiveGridService.handleUnhovered).toHaveBeenCalledWith(event);
//     });
//
//     it('should return reachable tile from activeGridService', () => {
//         const position = { x: 1, y: 1 };
//         mockActiveGridService.getReachableTile.and.returnValue(position);
//         expect(component.getReachableTile(position)).toBe(position);
//     });
//
//     it('should return highlighted tile from activeGridService', () => {
//         const position = { x: 1, y: 1 };
//         mockActiveGridService.getHighlightedTile.and.returnValue(position);
//         expect(component.getHighlightedTile(position)).toBe(position);
//     });
//
//     it('should determine if it is the players turn', () => {
//         mockTurnService.isMyTurn.and.returnValue(true);
//
//         const player = { id: 'player1', avatar: 'avatar1' };
//         const testGrid = { board: [[{ player: player }]] } as Grid;
//
//         gridSubject.next(testGrid);
//         fixture.detectChanges();
//
//         expect(component.isCurrentTurn(0, 0)).toBeTrue();
//     });
//
//     it('should return player last direction', () => {
//         const testGrid = {
//             board: [[{ player: { lastDirection: Directions.LEFT } as Player }]],
//         } as Grid;
//
//         gridSubject.next(testGrid);
//         fixture.detectChanges();
//
//         expect(component.getPlayerLastDirection(0, 0)).toBe(Directions.LEFT);
//     });
//
//     it('should return RIGHT if no last direction is found', () => {
//         const testGrid = {
//             board: [[{ player: {} }]],
//         } as Grid;
//
//         gridSubject.next(testGrid);
//         fixture.detectChanges();
//
//         expect(component.getPlayerLastDirection(0, 0)).toBe(Directions.RIGHT);
//     });
// });
