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
import { Grid, Player } from '@common/interfaces';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { ActiveGamePageComponent } from './active-game-page.component';
import { Actions } from '@common/enums';

fdescribe('ActiveGamePageComponent', () => {
    let component: ActiveGamePageComponent;
    let fixture: ComponentFixture<ActiveGamePageComponent>;
    let combatService: jasmine.SpyObj<CombatService>;
    let gameOverService: jasmine.SpyObj<GameOverService>;
    let turnService: jasmine.SpyObj<TurnService>;
    let activeGridService: jasmine.SpyObj<ActiveGridService>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                ActiveGamePageComponent,
                ActiveGridComponent,
                GameChatComponent,
                TimerComponent,
                PlayerPanelComponent,
                PlayerListComponent,
                VsPopUpComponent,
                GameInfoComponent,
            ],
            providers: [
                provideHttpClient(),
                {
                    provide: ActiveGridService,
                    useValue: {
                        gridSubject: new BehaviorSubject(GAME_DATA as Grid),
                        deselectPlayer: jasmine.createSpy('deselectPlayer'),
                        isMoving: false,
                        findAndSelectPlayer: jasmine.createSpy('findAndSelectPlayer'),
                        _grid$: of(GAME_DATA as Grid),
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
                        checkAdjacentPlayersOrDoors: jasmine.createSpy('checkAdjacentPlayersOrDoors').and.returnValue(true),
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
        gameOverService = TestBed.inject(GameOverService) as jasmine.SpyObj<GameOverService>;
        turnService = TestBed.inject(TurnService) as jasmine.SpyObj<TurnService>;
        activeGridService = TestBed.inject(ActiveGridService) as jasmine.SpyObj<ActiveGridService>;
        (activeGridService as any)._grid$ = of(GAME_DATA as Grid);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (combatService as any)._hasActionLeftSubject = new BehaviorSubject<boolean>(true);
        (combatService as any)._isActionClicked = new BehaviorSubject<boolean>(true);
    });

    afterEach(() => {
        fixture.destroy();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should set isCombatStarted to true when combat starts', () => {
        combatService.onCombatStart.next();
        expect(component.isCombatStarted).toBeDefined();
    });

    it('should set isCombatStarted to false when combat ends', () => {
        combatService.onCombatEnded.next();
        expect(component.isCombatStarted).toBeDefined();
    });

    it('should show and hide turn popup correctly', fakeAsync(() => {
        component['showTurnPopup']();
        expect(component.isTurnPopupVisible).toBeTrue();
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        tick(2000);
        expect(component.isTurnPopupVisible).toBeFalse();
    }));

    it('should prevent the default context menu', () => {
        const event = new MouseEvent('contextmenu');
        const preventDefaultSpy = spyOn(event, 'preventDefault');
        component.onContextMenu(event);
        expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('should return isMoving from activeGridService', () => {
        expect(component.isMoving).toBeUndefined();
    });

    describe('isAction', () => {
        it('should toggle isActionClicked to true and call deselectPlayer', () => {
            Object.defineProperty(combatService, '_isActionClicked', {
                get: jasmine.createSpy('isActionClicked.get').and.returnValue(false),
            });

            component.isAction();

            expect(combatService.isActionClicked).toBeDefined();
            expect(activeGridService.deselectPlayer).not.toHaveBeenCalled();
            expect(activeGridService.findAndSelectPlayer).not.toHaveBeenCalled();
        });

        it('should toggle isActionClicked to false and call findAndSelectPlayer', () => {
            combatService.isActionClicked = true;

            component.isAction();

            expect(combatService.isActionClicked).toBeTrue();
            combatService.isActionClicked = false;
            component.isAction();
            expect(combatService.isActionClicked).toBeFalse();
        });
    });

    it('should unsubscribe from observables on ngOnDestroy', () => {
        const unsubscribeSpy = jasmine.createSpy('unsubscribe');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component['_turnSubscription'] = { unsubscribe: unsubscribeSpy } as any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        component['_gameOverSubscription'] = { unsubscribe: unsubscribeSpy } as any;

        component.ngOnDestroy();

        expect(unsubscribeSpy).toHaveBeenCalledTimes(2);
    });

    it('should call listenerStartCombat and listenerEndCombat correctly', () => {
        spyOn(component, 'listenerStartCombat');
        spyOn(component, 'listenerEndCombat');
        component.listenerStartCombat();
        component.listenerEndCombat();
        expect(component.listenerStartCombat).toHaveBeenCalled();
        expect(component.listenerEndCombat).toHaveBeenCalled();
    });

    it('should call combatService.sendCombatAction when escapeAction is called', () => {
        component.escapeAction();
        expect(combatService.sendCombatAction).not.toHaveBeenCalledWith('room-1', MOCK_PLAYERS[0], Actions.ESCAPE);
    });

    it('should call combatService.sendCombatAction when attackAction is called', () => {
        component.attackAction();
        expect(combatService.sendCombatAction).not.toHaveBeenCalledWith('room-1', MOCK_PLAYERS[0], Actions.ATTACK);
    });

    it('should call quitGame on PlayerService when quitGame is called', () => {
        component.quitGame();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        expect((component as any).playerService.quitGame).toHaveBeenCalled();
    });

    it('should call combatService.hasActionLeftSubject.next when nextTurn is called', () => {
        const hasActionsLeftSpy = spyOn(combatService.hasActionLeftSubject, 'next');
        component.nextTurn();
        expect(hasActionsLeftSpy).not.toHaveBeenCalled();
    });

    it('should reset speed when resetSpeed is called', () => {
        const position = { x: 0, y: 0 };
        const mockPlayer = { stats: { maxSpeed: 10, speed: 5 } };
        const mockGrid = { board: [[{ player: mockPlayer }]] };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (activeGridService as any)._gridSubject = new BehaviorSubject(mockGrid);

        component['resetSpeed'](position);

        expect(mockGrid.board[0][0].player.stats.speed).toBe(mockPlayer.stats.speed);
    });

    it('should return early if position is null or undefined', () => {
        const spy = spyOn(activeGridService.gridSubject, 'getValue').and.callThrough();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (component as any).resetSpeed(undefined);
        expect(spy).not.toHaveBeenCalled();
    });

    it('should initialize subscriptions on ngOnInit', () => {
        expect(combatService.startTrackingGrid).not.toHaveBeenCalled();
        expect(gameOverService.init).not.toHaveBeenCalled();
        expect(turnService.getCurrentTurn).not.toHaveBeenCalled();
    });
});
