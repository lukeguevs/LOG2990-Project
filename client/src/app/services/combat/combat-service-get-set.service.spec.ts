// import { TestBed } from '@angular/core/testing';
// import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
// import { AlertService } from '@app/services/alert/alert.service';
// import { PlayerService } from '@app/services/player/player.service';
// import { SocketService } from '@app/services/socket/socket.service';
// import { TurnService } from '@app/services/turn/turn-service';
// import { GAME_DATA, MOCK_PLAYERS } from '@common/constants.spec';
// import { Grid } from '@common/interfaces';
// import { BehaviorSubject, Subscription } from 'rxjs';
// import { CombatService } from './combat.service';

// describe('CombatService', () => {
//     let combatService: CombatService;
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     let activeGridServiceMock: any;
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     let playerServiceMock: any;
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     let socketServiceMock: any;
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     let turnServiceMock: any;
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     let alertServiceMock: any;

//     beforeEach(() => {
//         activeGridServiceMock = {
//             grid$: new BehaviorSubject(null),
//         };
//         playerServiceMock = {
//             player: { id: 'player1' },
//             getPlayers: () => new BehaviorSubject([]),
//         };
//         socketServiceMock = {
//             sendMessage: jasmine.createSpy('sendMessage'),
//             on: jasmine.createSpy('on'),
//             off: jasmine.createSpy('off'),
//         };
//         turnServiceMock = {
//             getCurrentTurn: () => new BehaviorSubject(null),
//             isMyTurn: () => true,
//             unfreezeTurn: jasmine.createSpy('unfreezeTurn'),
//             nextTurn: jasmine.createSpy('nextTurn'),
//             onNewTurn: new BehaviorSubject(null),
//         };
//         alertServiceMock = {
//             announceWinner: jasmine.createSpy('announceWinner'),
//         };

//         TestBed.configureTestingModule({
//             providers: [
//                 CombatService,
//                 { provide: ActiveGridService, useValue: activeGridServiceMock },
//                 { provide: PlayerService, useValue: playerServiceMock },
//                 { provide: SocketService, useValue: socketServiceMock },
//                 { provide: TurnService, useValue: turnServiceMock },
//                 { provide: AlertService, useValue: alertServiceMock },
//             ],
//         });

//         combatService = TestBed.inject(CombatService);
//     });

//     it('should be created', () => {
//         expect(combatService).toBeTruthy();
//     });

//     describe('Getters and Setters', () => {
//         it('should get and set isCombat', () => {
//             combatService.isCombat = true;
//             expect(combatService.isCombat).toBeTrue();

//             combatService.isCombat = false;
//             expect(combatService.isCombat).toBeFalse();
//         });

//         it('should get and set isActionClicked', () => {
//             combatService.isActionClicked = true;
//             expect(combatService.isActionClicked).toBeTrue();

//             combatService.isActionClicked = false;
//             expect(combatService.isActionClicked).toBeFalse();
//         });

//         it('should get combatInitiator', () => {
//             const mockPlayer = MOCK_PLAYERS[1];
//             combatService['_combatInitiator'] = mockPlayer;
//             expect(combatService.combatInitiator).toEqual(mockPlayer);
//         });

//         it('should get attackedPlayer', () => {
//             const mockPlayer = MOCK_PLAYERS[0];
//             combatService['_attackedPlayer'] = mockPlayer;
//             expect(combatService.attackedPlayer).toEqual(mockPlayer);
//         });

//         it('should get hasActionLeft', () => {
//             combatService['_hasActionLeftSubject'].next(true);
//             expect(combatService.hasActionLeft).toBeTrue();

//             combatService['_hasActionLeftSubject'].next(false);
//             expect(combatService.hasActionLeft).toBeFalse();
//         });

//         it('should get hasActionLeftSubject', () => {
//             const subject = combatService.hasActionLeftSubject;
//             expect(subject).toBeInstanceOf(BehaviorSubject);
//         });
//     });
//     describe('updateEscapeAttempts', () => {
//         it('should emit escapeAttemptsUpdated event with the correct playerId', () => {
//             const playerId = 'player1';
//             spyOn(combatService.escapeAttemptsUpdated, 'emit');

//             combatService.updateEscapeAttempts(playerId);

//             expect(combatService.escapeAttemptsUpdated.emit).toHaveBeenCalledWith({ playerId });
//         });

//         it('should not emit escapeAttemptsUpdated event if playerId is undefined', () => {
//             spyOn(combatService.escapeAttemptsUpdated, 'emit');

//             combatService.updateEscapeAttempts(undefined);

//             expect(combatService.escapeAttemptsUpdated.emit).not.toHaveBeenCalled();
//         });
//     });
//     describe('getCombatWinner', () => {
//         it('should return an observable of the combat winner', () => {
//             const mockWinnerId = 'player1';
//             combatService['_combatWinner'].next(mockWinnerId);

//             let result: string | undefined;
//             combatService.getCombatWinner().subscribe((winnerId) => {
//                 result = winnerId;
//             });

//             expect(result).toEqual(mockWinnerId);
//         });

//         it('should return undefined if no winner is set', () => {
//             combatService['_combatWinner'].next(undefined);

//             let result: string | undefined;
//             combatService.getCombatWinner().subscribe((winnerId) => {
//                 result = winnerId;
//             });

//             expect(result).toBeUndefined();
//         });
//     });
//     describe('stopTrackingGrid', () => {
//         it('should unsubscribe from _newTurnSubscription', () => {
//             // Create a mock subscription for _newTurnSubscription
//             combatService['_newTurnSubscription'] = new Subscription();

//             // Spy on the unsubscribe method
//             spyOn(combatService['_newTurnSubscription'], 'unsubscribe');

//             // Call the method
//             combatService.stopTrackingGrid();

//             // Verify that unsubscribe was called
//             expect(combatService['_newTurnSubscription'].unsubscribe).toHaveBeenCalled();
//         });
//     });

//     describe('getAdjacentPlayerOrDoor', () => {
//         it('should call checkAdjacentPlayersOrDoors and return _isAction', () => {
//             const mockGrid = GAME_DATA as Grid;
//             combatService['_grid'] = mockGrid;
//             // eslint-disable-next-line @typescript-eslint/no-explicit-any
//             spyOn(combatService as any, 'checkAdjacentPlayersOrDoors');
//             combatService['_isAction'] = true;

//             const result = combatService.getAdjacentPlayerOrDoor();
//             expect(combatService['checkAdjacentPlayersOrDoors']).toHaveBeenCalledWith(mockGrid);
//             expect(result).toBeTrue();
//         });
//     });
// });
