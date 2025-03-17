import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
//import { BehaviorSubject, of } from 'rxjs';
import { ActiveGridService } from './active-grid.service';
import { PlayerMovementService } from '@app/services/player-mouvement/player-movement.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { Position } from '@common/types';
import { Grid, Player} from '@common/interfaces'; 
import { provideHttpClient } from '@angular/common/http';
import { GAME_DATA, MOCK_PLAYERS } from '@common/constants.spec';
import { ActiveClick } from '@app/interfaces/active-grid-interfaces';

xdescribe('ActiveGridService', () => {
    let service: ActiveGridService;
    let httpMock: HttpTestingController;
    let playerMovementService: jasmine.SpyObj<PlayerMovementService>;
    let socketService: jasmine.SpyObj<SocketService>;
    // let turnService: jasmine.SpyObj<TurnService>;
    // let router: jasmine.SpyObj<Router>;

    const mockGrid: Grid = GAME_DATA as Grid;
    const mockPlayer: Player = MOCK_PLAYERS[0];

    // Helper function to create an ActiveClick object
    function createActiveClick(grid: Grid, position: Position, button: number): ActiveClick {
        const mockMouseEvent = {
            button, // 0 for left-click, 2 for right-click
            altKey: false,
            buttons: button === 0 ? 1 : 2, // 1 for left-click, 2 for right-click
            clientX: 0,
            clientY: 0,
            ctrlKey: false,
            metaKey: false,
            shiftKey: false,
            // Add other required properties as needed
        } as unknown as MouseEvent; // Cast to MouseEvent

        return {
            grid,
            position,
            event: mockMouseEvent,
        };
    }

    beforeEach(() => {
        const playerMovementServiceSpy = jasmine.createSpyObj('PlayerMovementService', [
            'getReachableTiles',
            'getShortestPath',
            'movePlayer',
            'isValidMove',
            'getIsIceAdjacent',
        ]);

        const socketServiceSpy = jasmine.createSpyObj('SocketService', ['sendMessage', 'on', 'off', 'disconnect']);
        const turnServiceSpy = jasmine.createSpyObj('TurnService', ['init', 'blockPlaying', 'getQuittingPlayerId', 'ngOnDestroy', 'alert']);
        const routerSpy = jasmine.createSpyObj('Router', ['navigate', 'getCurrentNavigation']);

        TestBed.configureTestingModule({
            imports: [],
            providers: [
                ActiveGridService,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: PlayerMovementService, useValue: playerMovementServiceSpy },
                { provide: SocketService, useValue: socketServiceSpy },
                { provide: TurnService, useValue: turnServiceSpy },
                { provide: Router, useValue: routerSpy },
            ],
        });

        service = TestBed.inject(ActiveGridService);
        httpMock = TestBed.inject(HttpTestingController);
        playerMovementService = TestBed.inject(PlayerMovementService) as jasmine.SpyObj<PlayerMovementService>;
        socketService = TestBed.inject(SocketService) as jasmine.SpyObj<SocketService>;
        // turnService = TestBed.inject(TurnService) as jasmine.SpyObj<TurnService>;
        // router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('handleClick', () => {
        it('should select player on left click if player is selectable', () => {
            const activeClick = createActiveClick(mockGrid, { x: 0, y: 0 }, 0); // Left-click
            const isCurrentTurn = () => true;

            mockGrid.board[0][0].player = mockPlayer;
            service.handleClick(activeClick, isCurrentTurn);
            console.log (service.selectedPlayer);

            expect(service.selectedPlayer).toEqual(mockPlayer);
        });

        it('should move player on left click if player is selected', () => {
            const activeClick = createActiveClick(mockGrid, { x: 1, y: 0 }, 0); // Left-click
            const isCurrentTurn = () => true;

            service['_selectedPlayer'] = mockPlayer;
            playerMovementService.getShortestPath.and.returnValue({ positions: [], cost: 0, turns: 0 });

            service.handleClick(activeClick, isCurrentTurn);

            expect(playerMovementService.getShortestPath).toHaveBeenCalled();
            expect(socketService.sendMessage).toHaveBeenCalled();
        });

        it('should return player or tile on right click in debug mode', () => {
            const activeClick = createActiveClick(mockGrid, { x: 0, y: 0 }, 2); // Right-click
            const isCurrentTurn = () => true;

            service['_isDebug'] = true;
            mockGrid.board[0][0].player = mockPlayer;

            const result = service.handleClick(activeClick, isCurrentTurn);
            expect(result).toEqual(mockPlayer);
        });
    });
});