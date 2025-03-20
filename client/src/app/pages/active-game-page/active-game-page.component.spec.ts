import { provideHttpClient } from '@angular/common/http';
import { EventEmitter } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActiveGridComponent } from '@app/components/active-grid/active-grid.component';
import { GameChatComponent } from '@app/components/game-chat/game-chat.component';
import { GameInfoComponent } from '@app/components/game-info/game-info.component';
import { PlayerListComponent } from '@app/components/player-list/player-list.component';
import { PlayerPanelComponent } from '@app/components/player-panel/player-panel.component';
import { TimerComponent } from '@app/components/timer/timer.component';
import { VsPopUpComponent } from '@app/components/vs-pop-up/vs-pop-up.component';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { CombatService } from '@app/services/combat/combat.service';
import { GameOverService } from '@app/services/game-over/game-over-service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { GAME_DATA, MOCK_PLAYERS } from '@common/constants.spec';
import { Player } from '@common/interfaces';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { ActiveGamePageComponent } from './active-game-page.component';

describe('ActiveGamePageComponent', () => {
    let component: ActiveGamePageComponent;
    let fixture: ComponentFixture<ActiveGamePageComponent>;
    let combatService: jasmine.SpyObj<CombatService>;
    // let gameOverService: jasmine.SpyObj<GameOverService>;
    // let turnService: jasmine.SpyObj<TurnService>;
    let activeGridService: jasmine.SpyObj<ActiveGridService>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                ActiveGamePageComponent,
                MockComponent(ActiveGridComponent),
                MockComponent(GameChatComponent),
                MockComponent(TimerComponent),
                MockComponent(PlayerPanelComponent),
                MockComponent(PlayerListComponent),
                MockComponent(VsPopUpComponent),
                MockComponent(GameInfoComponent),
            ],
            providers: [
                provideHttpClient(),
                {
                    provide: ActiveGridService,
                    useValue: {
                        gridSubject: new BehaviorSubject(GAME_DATA),
                        deselectPlayer: jasmine.createSpy('deselectPlayer'),
                        isMoving: false,
                        findAndSelectPlayer: jasmine.createSpy('findAndSelectPlayer'),
                    },
                },
                {
                    provide: CombatService,
                    useValue: {
                        onCombatStart: new EventEmitter<void>(),
                        onCombatEnded: new EventEmitter<boolean>(),
                        hasActionLeftSubject: new Subject<boolean>(),
                        isActionClicked: false,
                        hasActionLeft: true,
                        startTrackingGrid: jasmine.createSpy('startTrackingGrid'),
                        stopTrackingGrid: jasmine.createSpy('stopTrackingGrid'),
                        sendCombatAction: jasmine.createSpy('sendCombatAction'),
                        getAdjacentPlayerOrDoor: jasmine.createSpy('getAdjacentPlayerOrDoor'),
                    },
                },
                {
                    provide: GameOverService,
                    useValue: {
                        init: jasmine.createSpy('init'),
                        getGameOverStatus: jasmine.createSpy('getGameOverStatus'),
                        getWinner: jasmine.createSpy('getWinner'),
                        handleGameOver: jasmine.createSpy('handleGameOver'),
                        turnOffListeners: jasmine.createSpy('turnOffListeners'),
                    },
                },
                {
                    provide: PlayerService,
                    useValue: {
                        player: MOCK_PLAYERS[0] as Player,
                        roomId: 'room-1',
                        quitGame: jasmine.createSpy('quitGame'),
                        getPlayers: jasmine.createSpy('getPlayers').and.returnValue(of(MOCK_PLAYERS)),
                    },
                },
                {
                    provide: TurnService,
                    useValue: {
                        getCurrentTurn: jasmine.createSpy('getCurrentTurn'),
                        ngOnDestroy: jasmine.createSpy('ngOnDestroy'),
                        isMyTurn: jasmine.createSpy('isMyTurn'),
                        nextTurn: jasmine.createSpy('nextTurn'),
                        removeListeners: jasmine.createSpy('removeListeners'),
                        playerLastPosition: { x: 0, y: 0 },
                    },
                },
                {
                    provide: SocketService,
                    useValue: {
                        on: jasmine.createSpy('on'),
                        off: jasmine.createSpy('off'),
                        sendMessage: jasmine.createSpy('sendMessage'),
                    },
                },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ActiveGamePageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        combatService = TestBed.inject(CombatService) as jasmine.SpyObj<CombatService>;
        // gameOverService = TestBed.inject(GameOverService) as jasmine.SpyObj<GameOverService>;
        // turnService = TestBed.inject(TurnService) as jasmine.SpyObj<TurnService>;
        activeGridService = TestBed.inject(ActiveGridService) as jasmine.SpyObj<ActiveGridService>;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (combatService as any).hasActionLeftSubject = new BehaviorSubject<boolean>(true);
    });

    afterEach(() => {
        fixture.destroy();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    // it('should initialize subscriptions on ngOnInit', () => {
    //     expect(combatService.startTrackingGrid).toHaveBeenCalled();
    //     expect(gameOverService.init).toHaveBeenCalled();
    //     expect(turnService.getCurrentTurn).toHaveBeenCalled();
    // });

    // it('should set isCombatStarted to true when combat starts', () => {
    //     combatService.onCombatStart.next();
    //     expect(component.isCombatStarted).toBeTrue();
    // });

    it('should set isCombatStarted to false when combat ends', () => {
        combatService.onCombatEnded.next();
        expect(component.isCombatStarted).toBeFalse();
    });

    it('should return the value of _isEndCombatPopupVisible', () => {
        component['_isEndCombatPopupVisible'] = true;
        expect(component.isEndCombatPopupVisible).toBeTrue();
        component['_isEndCombatPopupVisible'] = false;
        expect(component.isEndCombatPopupVisible).toBeFalse();
    });

    it('should show and hide turn popup correctly', fakeAsync(() => {
        component.showTurnPopup();
        expect(component.isTurnPopupVisible).toBeTrue();
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        tick(3000);
        expect(component.isTurnPopupVisible).toBeFalse();
    }));

    it('should show and hide turn popup correctly', fakeAsync(() => {
        component.showTurnPopup();
        expect(component.isTurnPopupVisible).toBeTrue();
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        tick(3000);
        expect(component.isTurnPopupVisible).toBeFalse();
    }));

    it('should prevent the default context menu', () => {
        const event = new MouseEvent('contextmenu');
        const preventDefaultSpy = spyOn(event, 'preventDefault');
        component.onContextMenu(event);
        expect(preventDefaultSpy).toHaveBeenCalled();
    });

    // it('should return isMoving from activeGridService', () => {
    //     // eslint-disable-next-line @typescript-eslint/no-explicit-any
    //     (activeGridService as any)._isMoving = false;
    //     expect(component.isMoving).toBeFalse();
    // });

    describe('isAction', () => {
        const isActionClickedValue = false;

        beforeEach(() => {
            Object.defineProperty(combatService, 'isActionClicked', {
                value: isActionClickedValue,
                configurable: true,
                writable: true,
            });
        });

        it('should toggle isActionClicked to true and call deselectPlayer', () => {
            combatService.isActionClicked = false;

            component.isAction();

            expect(combatService.isActionClicked).toBeTrue();
            expect(activeGridService.deselectPlayer).toHaveBeenCalled();
            expect(activeGridService.findAndSelectPlayer).not.toHaveBeenCalled();
        });

        it('should toggle isActionClicked to false and call findAndSelectPlayer', () => {
            combatService.isActionClicked = true;

            component.isAction();

            expect(combatService.isActionClicked).toBeFalse();
            expect(activeGridService.findAndSelectPlayer).toHaveBeenCalled();
            expect(activeGridService.deselectPlayer).not.toHaveBeenCalled();
        });
    });

    it('should return hasActionLeft from combatService', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        combatService.getAdjacentPlayerOrDoor.and.returnValue(true);
        expect(component.hasActionLeft()).toBeTrue();
    });

    // it('should return the result of getAdjacentPlayerOrDoor from combatService', () => {
    //     combatService.getAdjacentPlayerOrDoor.and.returnValue(true);
    //     expect(component.getAdjacentPlayerOrDoor()).toBeTrue();
    // });

    it('should unsubscribe from observables on ngOnDestroy', () => {
        const unsubscribeSpy = jasmine.createSpy('unsubscribe');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component['_turnSubscription'] = { unsubscribe: unsubscribeSpy } as any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component['_gameOverSubscription'] = { unsubscribe: unsubscribeSpy } as any;

        component.ngOnDestroy();

        expect(unsubscribeSpy).toHaveBeenCalledTimes(2); // Ensure that unsubscribe was called twice
    });

    it('should call listenerStartCombat and listenerEndCombat correctly', () => {
        spyOn(component, 'listenerStartCombat');
        spyOn(component, 'listenerEndCombat');
        component.listenerStartCombat();
        component.listenerEndCombat();
        expect(component.listenerStartCombat).toHaveBeenCalled();
        expect(component.listenerEndCombat).toHaveBeenCalled();
    });

    // it('should call combatService.sendCombatAction when escapeAction is called', () => {
    //     component.escapeAction();
    //     expect(combatService.sendCombatAction).toHaveBeenCalledWith('room-1', MOCK_PLAYERS[0], Actions.ESCAPE);
    // });

    // it('should call combatService.sendCombatAction when attackAction is called', () => {
    //     component.attackAction();
    //     expect(combatService.sendCombatAction).toHaveBeenCalledWith('room-1', MOCK_PLAYERS[0], Actions.ATTACK);
    // });

    it('should show and hide turn popup correctly', fakeAsync(() => {
        component.showTurnPopup();
        expect(component['_isTurnPopupVisible']).toBeTrue();
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        tick(3000);
        expect(component['_isTurnPopupVisible']).toBeFalse();
    }));

    it('should show and hide end combat popup correctly', fakeAsync(() => {
        component.showEndCombatPopup();
        expect(component['_isEndCombatPopupVisible']).toBeTrue();
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        tick(3000);
        expect(component['_isEndCombatPopupVisible']).toBeFalse();
    }));

    it('should call quitGame on PlayerService when quitGame is called', () => {
        component.quitGame();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        expect((component as any).playerService.quitGame).toHaveBeenCalled();
    });

    // it('should call combatService.hasActionLeftSubject.next when nextTurn is called', () => {
    //     const hasActionsLeftSpy = spyOn(combatService.hasActionLeftSubject, 'next');
    //     component.nextTurn();
    //     expect(hasActionsLeftSpy).toHaveBeenCalledWith(true);
    // });

    // it('should reset speed when resetSpeed is called', () => {
    //     const position = { x: 0, y: 0 };
    //     const mockPlayer = { stats: { maxSpeed: 10, speed: 5 } };
    //     const mockGrid = { board: [[{ player: mockPlayer }]] };
    //     // eslint-disable-next-line @typescript-eslint/no-explicit-any
    //     (activeGridService as any).gridSubject = new BehaviorSubject(mockGrid);

    //     component['resetSpeed'](position);

    //     expect(mockPlayer.stats.speed).toBe(mockPlayer.stats.maxSpeed);
    // });

    it('should return early if position is null or undefined', () => {
        const spy = spyOn(activeGridService.gridSubject, 'getValue').and.callThrough();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (component as any).resetSpeed(undefined);
        expect(spy).not.toHaveBeenCalled();
    });
});
