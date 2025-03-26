import { TestBed } from '@angular/core/testing';
import { SocketService } from '@app/services/socket/socket.service';
import { MOCK_PLAYERS } from '@common/constants.spec';
import { CombatResults } from '@common/enums';
import { ActiveGameEvents, DebugEvents } from '@common/gateway-events';
import { CombatUpdate, DebugResponse, GameDisconnect, Player, ToggleDoor, TurnUpdate } from '@common/interfaces';
import { BehaviorSubject, Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { PlayerService } from '../player/player.service';
import { LogService } from './log.service';

fdescribe('LogService', () => {
  let service: LogService;
  let mockSocketService: jasmine.SpyObj<SocketService>;
  let mockPlayerService: jasmine.SpyObj<PlayerService>;

  const mockPlayer1: Player = MOCK_PLAYERS[0];
  const mockPlayer2: Player = MOCK_PLAYERS[1];
  const mockPlayers = [mockPlayer1, mockPlayer2];

  beforeEach(() => {
    // Create spy objects
    mockSocketService = jasmine.createSpyObj('SocketService', ['on', 'off']);
    mockPlayerService = jasmine.createSpyObj('PlayerService', ['getPlayers'], {
        player: mockPlayer1
    });

    const playersSubject = new BehaviorSubject<Player[]>(mockPlayers);
    mockPlayerService.getPlayers.and.returnValue(playersSubject.asObservable().pipe(take(1)));

    TestBed.configureTestingModule({
      providers: [
        LogService,
        { provide: SocketService, useValue: mockSocketService },
        { provide: PlayerService, useValue: mockPlayerService }
      ]
    });

      service = TestBed.inject(LogService);
    service.setupListeners(); 
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
    


  describe('ngOnDestroy', () => {
    it('should remove all socket listeners', () => {
      service.ngOnDestroy();
      
      expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.CombatUpdate);
      expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.NextTurn);
      expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.PlayerDisconnect);
      expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.CombatInitiated);
      expect(mockSocketService.off).toHaveBeenCalledWith(ActiveGameEvents.DoorUpdate);
    });
  });

  describe('logs', () => {
    it('should return logs as observable', () => {
      const logs$ = service.logs;
      expect(logs$).toBeInstanceOf(Observable);
    });
  });

  describe('filterLogs', () => {
    beforeEach(() => {
      const log1 = service['createNewLog']('Message 1', mockPlayer1);
      const log2 = service['createNewLog']('Message 2', mockPlayer2);
      const log3 = service['createNewLog']('Message 3', undefined, mockPlayer1);
      service['_allLogs'] = [log1, log2, log3];
      service['_logs'].next([log1, log2, log3]);
    });

    it('should filter logs to show only those related to current player', () => {
      service.filterLogs();
      
      service.logs.subscribe(logs => {
        expect(logs.length).toBe(2); 
        expect(logs.some(l => l.message?.player?.id === mockPlayer1.id)).toBeTrue();
        expect(logs.some(l => l.defendingPlayer?.id === mockPlayer1.id)).toBeTrue();
      });
      expect(service['_areLogsFiltered']).toBeTrue();
    });

    it('should unfilter logs when called again', () => {
      service.filterLogs();
      service.filterLogs();
      
      service.logs.subscribe(logs => {
        expect(logs.length).toBe(3);
      });
      expect(service['_areLogsFiltered']).toBeFalse();
    });

    it('should do nothing if no player is set', () => {
      mockPlayerService.player = undefined as any;
      service.filterLogs();
      
      service.logs.subscribe(logs => {
        expect(logs.length).toBe(2);
      });
    });
  });

  describe('setupListeners', () => {
    it('should set up all socket listeners', () => {
      expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.CombatUpdate, jasmine.any(Function));
      expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.TurnUpdate, jasmine.any(Function));
      expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.PlayerDisconnect, jasmine.any(Function));
      expect(mockSocketService.on).toHaveBeenCalledWith(ActiveGameEvents.DoorUpdate, jasmine.any(Function));
      expect(mockSocketService.on).toHaveBeenCalledWith(DebugEvents.ToggleDebug, jasmine.any(Function));
    });
  });

    describe('handleCombatUpdate', () => {
    service['_areLogsFiltered'] = false;
    const mockCombatUpdate = (message: CombatResults, attackerId: string, defenderId: string) => ({
      message,
      gameState: {
        players: mockPlayers,
        combat: {
          attacker: attackerId,
          defender: defenderId,
          turn: 'player1',
          initialStats: {
              attacker: {
                life: 1,
                speed: 1,
                attack: 1,
                defense: 1,
              },
              defender: {
                life: 1,
                speed: 1,
                attack: 1,
                defense: 1,
              }
          }
          },
        },
      damage: 1,
      roomId: 'room1',
      diceAttack: 5,
      diceDefense: 3
    });

      it('should handle ATTACK_DEFEATED with winner announcement', () => {
      const update = mockCombatUpdate(CombatResults.ATTACK_DEFEATED, mockPlayer1.id, mockPlayer2.id);
      service['handleCombatUpdate'](update);
      
      service.logs.subscribe(logs => {
        expect(logs.some(l => l.message?.message.includes('a gagné'))).toBeTrue();
      });
    });

    it('should handle ATTACK_NOT_DEFEATED with attack log', () => {
      const update = mockCombatUpdate(CombatResults.ATTACK_NOT_DEFEATED, mockPlayer1.id, mockPlayer2.id);
      service['handleCombatUpdate'](update);
      
      service.logs.subscribe(logs => {
        expect(logs.some(l => l.message?.message.includes('a attaqué'))).toBeTrue();
        expect(logs.some(l => l.message?.message.includes('roulé un'))).toBeTrue();
      });
    });

    it('should handle ESCAPE_SUCCEEDED with escape logs', () => {
      const update = mockCombatUpdate(CombatResults.ESCAPE_SUCCEEDED, mockPlayer1.id, mockPlayer2.id);
      service['handleCombatUpdate'](update);
      
      service.logs.subscribe(logs => {
        expect(logs.some(l => l.message?.message.includes('tente de fuir'))).toBeTrue();
        expect(logs.some(l => l.message?.message.includes('a fui'))).toBeTrue();
      });
    });

    it('should handle ESCAPE_FAILED with escape logs', () => {
      const update = mockCombatUpdate(CombatResults.ESCAPE_FAILED, mockPlayer1.id, mockPlayer2.id);
      service['handleCombatUpdate'](update);
      
      service.logs.subscribe(logs => {
        expect(logs.some(l => l.message?.message.includes('tente de fuir'))).toBeTrue();
        expect(logs.some(l => l.message?.message.includes('pas pu fuir'))).toBeTrue();
      });
    });

    it('should not add logs for combat updates not involving current player', () => {
      mockPlayerService.player = { id: 'player3', name: 'Player 3' } as Player;
      const update = mockCombatUpdate(CombatResults.ATTACK_NOT_DEFEATED, mockPlayer1.id, mockPlayer2.id);
      service['handleCombatUpdate'](update);
      
      service.logs.subscribe(logs => {
        expect(logs.length).toBe(0);
      });
    });
  });

  describe('socket event handlers', () => {
    it('should handle TurnUpdate event', () => {
      const turnUpdateHandler = mockSocketService.on.calls.argsFor(1)[1] as (data: TurnUpdate) => void;
      const turnUpdate: TurnUpdate = { player: mockPlayer1 };
      
      turnUpdateHandler(turnUpdate);
      
      service.logs.subscribe(logs => {
        expect(logs.some(l => l.message?.message.includes('tour de'))).toBeTrue();
      });
    });
      
    it('should handle PlayerDisconnect event', () => {
        const disconnectHandler = mockSocketService.on.calls.argsFor(2)[1] as (data: GameDisconnect) => void;
      const disconnect: GameDisconnect = { 
        playerId: mockPlayer1.id, 
        remainingPlayers: [mockPlayer2] 
      };
      
      disconnectHandler(disconnect);
      
      service.logs.subscribe(logs => {
        expect(logs.some(l => l.message?.message.includes('déconnecté'))).toBeTrue();
      });
      expect(service['_remainingPlayers'].value).toEqual([mockPlayer2]);
    });
    
    it('should handle DoorUpdate event', () => {
        const doorHandler = mockSocketService.on.calls.argsFor(3)[1] as (data: ToggleDoor) => void;
        const doorUpdate: ToggleDoor = { 
            isOpened: true,
            player: mockPlayer1, 
            position: { x: 0, y: 0 },
        };
        
        doorHandler(doorUpdate);
        
        service.logs.subscribe(logs => {
        expect(logs.some(l => l.message?.message.includes('Porte'))).toBeTrue();
      });
    });
    
    it('should handle ToggleDebug event', () => {
        const debugHandler = mockSocketService.on.calls.argsFor(4)[1] as (data: DebugResponse) => void;
        const debugResponse: DebugResponse = { 
            isDebug: true 
        };
        
        debugHandler(debugResponse);
        
        service.logs.subscribe(logs => {
            expect(logs.some(l => l.message?.message.includes('Mode débug'))).toBeTrue();
        });
    });
    it('should handle CombatUpdate event and process different combat outcomes', () => {
        const handleCombatUpdateSpy = spyOn(service as any, 'handleCombatUpdate').and.callThrough();
        const combatUpdateHandler = mockSocketService.on.calls.argsFor(5)[1] as (data: CombatUpdate) => void;
        const combatUpdate: CombatUpdate = {
            message: CombatResults.ATTACK_NOT_DEFEATED,
            gameState: {
                players: mockPlayers,
                combat: {
                    attacker: mockPlayer1.id,
                    defender: mockPlayer2.id,
                    turn: mockPlayer1.id,
                    initialStats: {
                        attacker: {
                            life: 10,
                            speed: 5,
                            attack: 3,
                            defense: 2,
                        },
                        defender: {
                            life: 10,
                            speed: 4,
                            attack: 2,
                            defense: 3,
                        }
                    }
                },
            },
            damage: 2,
            roomId: 'room1',
            diceAttack: 5,
            diceDefense: 3
        };
        combatUpdateHandler(combatUpdate);
    
        expect(handleCombatUpdateSpy).toHaveBeenCalledWith(combatUpdate);
        

    });
});

  describe('createNewLog', () => {
    it('should create a log with message and player', () => {
      const log = service['createNewLog']('Test message', mockPlayer1);
      
      expect(log.message?.message).toBe('Test message');
      expect(log.message?.player).toBe(mockPlayer1);
      expect(log.message?.time).toBeDefined();
    });

      it('should create a log with defending player', () => {
          const log = service['createNewLog']('Test message', mockPlayer1, mockPlayer2);
      
      expect(log.defendingPlayer).toBe(mockPlayer2);
    });

    it('should create a log without players', () => {
      const log = service['createNewLog']('Test message');
      
      expect(log.message?.player).toBeUndefined();
      expect(log.defendingPlayer).toBeUndefined();
    });
  });
});