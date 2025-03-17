// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { ActiveGamePageComponent } from './active-game-page.component';
// import { CombatService } from '@app/services/combat/combat.service';
// import { TurnService } from '@app/services/turn/turn-service';
// import { GameOverService } from '@app/services/game-over/game-over-service';
// import { PlayerService } from '@app/services/player/player.service';
// import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
// import { of, BehaviorSubject } from 'rxjs';
// import { POPUP_LENGTH } from '@common/constants';
// import { EventEmitter } from '@angular/core';
//
// describe('ActiveGamePageComponent', () => {
//     let component: ActiveGamePageComponent;
//     let fixture: ComponentFixture<ActiveGamePageComponent>;
//     let combatServiceMock: jasmine.SpyObj<CombatService>;
//     let turnServiceMock: jasmine.SpyObj<TurnService>;
//     let gameOverServiceMock: jasmine.SpyObj<GameOverService>;
//     let playerServiceMock: jasmine.SpyObj<PlayerService>;
//     let activeGridServiceMock: jasmine.SpyObj<ActiveGridService>;
//
//     beforeEach(async () => {
//         combatServiceMock = jasmine.createSpyObj('CombatService', [
//             'startTrackingGrid',
//             'stopTrackingGrid',
//             'sendCombatAction',
//         ]);
//         turnServiceMock = jasmine.createSpyObj('TurnService', [
//             'getCurrentTurn',
//             'isMyTurn',
//             'nextTurn',
//             'blockPlaying',
//             'playerLastPosition',
//         ]);
//         gameOverServiceMock = jasmine.createSpyObj('GameOverService', [
//             'getGameOverStatus',
//             'getWinner',
//             'handleGameOver',
//         ]);
//         playerServiceMock = jasmine.createSpyObj('PlayerService', ['quitGame']);
//         activeGridServiceMock = jasmine.createSpyObj('ActiveGridService', ['isMoving', 'ngOnDestroy']);
//
//         // Mock EventEmitter for onCombatStart
//         combatServiceMock.onCombatStart = new EventEmitter<void>();
//
//         // Mock observables with specific types
//         turnServiceMock.getCurrentTurn = jasmine.createSpy().and.returnValue(of(undefined)); // Mock as Observable<Player | undefined>
//         gameOverServiceMock.getGameOverStatus = jasmine.createSpy().and.returnValue(of(false)); // Mock as Observable<boolean>
//         gameOverServiceMock.getWinner = jasmine.createSpy().and.returnValue(of(undefined)); // Mock as Observable<Player | undefined>
//
//         // Mock gridSubject as a BehaviorSubject
//         const mockGrid = { board: [[]] };
//         activeGridServiceMock.gridSubject = new BehaviorSubject(mockGrid);
//
//         await TestBed.configureTestingModule({
//             providers: [
//                 { provide: CombatService, useValue: combatServiceMock },
//                 { provide: TurnService, useValue: turnServiceMock },
//                 { provide: GameOverService, useValue: gameOverServiceMock },
//                 { provide: PlayerService, useValue: playerServiceMock },
//                 { provide: ActiveGridService, useValue: activeGridServiceMock },
//             ],
//         }).compileComponents();
//
//         fixture = TestBed.createComponent(ActiveGamePageComponent);
//         component = fixture.componentInstance;
//     });
//
//     afterEach(() => {
//         fixture.destroy();
//     });
//
//     it('should create the component', () => {
//         expect(component).toBeTruthy();
//     });
//
//     it('should initialize subscriptions on ngOnInit', () => {
//         spyOn(component, 'listenerStartCombat');
//         component.ngOnInit();
//         expect(combatServiceMock.startTrackingGrid).toHaveBeenCalled();
//         expect(component.listenerStartCombat).toHaveBeenCalled();
//     });
//
//     it('should unsubscribe from subscriptions on ngOnDestroy', () => {
//         component.ngOnInit();
//         spyOn(component['_turnSubscription'], 'unsubscribe');
//         spyOn(component['_gameOverSubscription'], 'unsubscribe');
//         spyOn(component['_combatSubscription'], 'unsubscribe');
//         component.ngOnDestroy();
//         expect(component['_turnSubscription'].unsubscribe).toHaveBeenCalled();
//         expect(component['_gameOverSubscription'].unsubscribe).toHaveBeenCalled();
//         expect(component['_combatSubscription'].unsubscribe).toHaveBeenCalled();
//         expect(combatServiceMock.stopTrackingGrid).toHaveBeenCalled();
//     });
//
//     it('should show turn popup and hide it after POPUP_LENGTH', () => {
//         jasmine.clock().install(); // Mock setTimeout
//         component.showTurnPopup();
//         expect(component.isTurnPopupVisible).toBeTrue();
//         jasmine.clock().tick(POPUP_LENGTH); // Simulate timeout
//         expect(component.isTurnPopupVisible).toBeFalse();
//         jasmine.clock().uninstall();
//     });
//
//     it('should reset player speed on resetSpeed', () => {
//         const mockPosition = { x: 0, y: 0 };
//         const mockPlayer = { stats: { maxSpeed: 10, speed: 5 } };
//         const mockGrid = { board: [[{ player: mockPlayer }]] };
//         activeGridServiceMock.gridSubject.next(mockGrid); // Update BehaviorSubject value
//         // eslint-disable-next-line @typescript-eslint/no-explicit-any
//         (component as any).resetSpeed(mockPosition);
//         expect(mockPlayer.stats.speed).toBe(mockPlayer.stats.maxSpeed);
//     });
//
//     it('should call quitGame on playerService', () => {
//         component.quitGame();
//         expect(playerServiceMock.quitGame).toHaveBeenCalled();
//     });
//
//     it('should call nextTurn on turnService', () => {
//         component.nextTurn();
//         expect(turnServiceMock.nextTurn).toHaveBeenCalled();
//     });
// });
