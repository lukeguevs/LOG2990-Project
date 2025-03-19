import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { ESCAPE_PERCENTAGE, MAX_ESCAPE_ATTEMPTS, MAX_STAT } from '@common/constants';
import { FAKE_ID } from '@common/constants.spec';
import { Actions, CombatResults, TileTypes } from '@common/enums';
import { GameState, Player, RoomData } from '@common/interfaces';
import { Test, TestingModule } from '@nestjs/testing';
import { cloneDeep } from 'lodash';

describe('CombatService', () => {
    let combatService: CombatService;
    let gameRoomService: GameRoomService;

    const ROOM_ID = 'room1';
    const PLAYER_1: Player = {
        id: 'player1',
        stats: { speed: 10, maxSpeed: 10, life: 100, attack: 10, defense: 10 },
        victories: 0,
        escapeAttempts: MAX_ESCAPE_ATTEMPTS,
        isIceApplied: false,
        isHost: true,
        position: { x: 0, y: 0 },
    };
    const PLAYER_2: Player = {
        id: 'player2',
        stats: { speed: 5, maxSpeed: 5, life: 100, attack: 5, defense: 5 },
        victories: 0,
        escapeAttempts: MAX_ESCAPE_ATTEMPTS,
        isIceApplied: false,
        isHost: false,
        position: { x: 1, y: 1 },
    };
    const NON_DEBUG_ROOM: RoomData = {
        players: [PLAYER_1, PLAYER_2],
        gameState: { players: [] },
        isDebug: false,
        playerMax: 4,
        playerMin: 2,
        isLocked: false,
        selectedAvatars: [],
    };
    const DEFAULT_ROOM_MOCK: RoomData = {
        ...NON_DEBUG_ROOM,
        gameState: {
            combat: {
                attacker: 'player1',
                defender: 'player2',
                turn: 'player1',
                initialStats: {
                    attacker: { ...PLAYER_1.stats },
                    defender: { ...PLAYER_2.stats },
                },
            },
            players: [PLAYER_1, PLAYER_2],
        },
        map: {
            board: [[{ tile: TileTypes.DEFAULT, player: PLAYER_1, item: { name: '', description: '' } }]],
            name: 'test',
            description: 'test',
            imagePayload: 'test',
            gameMode: 'CTF',
            gridSize: 10,
            isHidden: true,
            lastModified: '',
            _id: FAKE_ID,
        },
        isDebug: false,
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CombatService,
                {
                    provide: GameRoomService,
                    useValue: {
                        rooms: new Map(),
                        getPlayers: jest.fn().mockImplementation((roomId: string) => {
                            const room = gameRoomService.rooms.get(roomId);
                            return room ? room.players : [];
                        }),
                    },
                },
            ],
        }).compile();

        combatService = module.get<CombatService>(CombatService);
        gameRoomService = module.get<GameRoomService>(GameRoomService);

        gameRoomService.rooms.set(ROOM_ID, DEFAULT_ROOM_MOCK);
    });

    afterEach(async () => {
        gameRoomService.rooms.set(ROOM_ID, DEFAULT_ROOM_MOCK);
    });

    it('should be defined', () => {
        expect(combatService).toBeDefined();
    });

    describe('handleStartCombat', () => {
        it('should return a message if no target is found', () => {
            const result = combatService.handleStartCombat('player1', ROOM_ID);
            expect(result).toEqual({ message: 'No target found' });
        });

        it('should start combat if a target is found', () => {
            const result = combatService.handleStartCombat('player1', ROOM_ID, PLAYER_2);

            if ('gameState' in result) {
                expect(result.message).toBe(CombatResults.COMBAT_STARTED);
                expect(result.gameState.players).toEqual([PLAYER_1, PLAYER_2]);
            } else {
                fail('Expected result to have gameState property');
            }
        });
    });

    describe('startCombat', () => {
        it('should initialize combat state correctly', () => {
            const result = combatService.startCombat('player1', 'player2', ROOM_ID);
            expect(result.message).toBe(CombatResults.COMBAT_STARTED);
            expect(result.gameState.combat.attacker).toBe('player1');
            expect(result.gameState.combat.defender).toBe('player2');
        });
    });

    describe('processCombatAction', () => {
        it('should handle attack action', () => {
            const result = combatService.processCombatAction(Actions.ATTACK, ROOM_ID) as {
                message: CombatResults;
                gameState: GameState;
            };
            expect(result.message).toBe(CombatResults.ATTACK_NOT_DEFEATED);
        });

        it('should handle escape action', () => {
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            jest.spyOn(Math, 'random').mockReturnValue(ESCAPE_PERCENTAGE - 0.1);
            const result = combatService.processCombatAction(Actions.ESCAPE, ROOM_ID) as {
                message: CombatResults;
                gameState: GameState;
            };
            expect([CombatResults.ESCAPE_SUCCEEDED, CombatResults.ESCAPE_FAILED]).toContain(result.message);
        });
    });

    describe('handleAttack', () => {
        it('should handle attack and not defeat the defender', () => {
            gameRoomService.rooms.set(ROOM_ID, {
                ...NON_DEBUG_ROOM,
                gameState: {
                    combat: {
                        attacker: 'player1',
                        defender: 'player2',
                        turn: 'player1',
                        initialStats: {
                            attacker: { ...PLAYER_1.stats },
                            defender: { ...PLAYER_2.stats },
                        },
                    },
                    players: [PLAYER_1, PLAYER_2],
                },
            });

            const result = combatService.handleAttack(PLAYER_1, PLAYER_2, ROOM_ID);
            expect(result.message).toBe(CombatResults.ATTACK_NOT_DEFEATED);
        });

        it('should handle attack and defeat the defender', () => {
            const weakPlayer = { ...PLAYER_2, stats: { ...PLAYER_2.stats, life: 1 } };
            gameRoomService.rooms.set(ROOM_ID, {
                ...NON_DEBUG_ROOM,
                gameState: {
                    combat: {
                        attacker: 'player1',
                        defender: 'player2',
                        turn: 'player1',
                        initialStats: {
                            attacker: { ...PLAYER_1.stats },
                            defender: { ...weakPlayer.stats },
                        },
                    },
                    players: [PLAYER_1, weakPlayer],
                },
            });

            const result = combatService.handleAttack(PLAYER_1, weakPlayer, ROOM_ID);
            expect(result.message).toBe(CombatResults.ATTACK_DEFEATED);
        });
    });

    describe('handleEscape', () => {
        it('should handle escape successfully', () => {
            gameRoomService.rooms.set(ROOM_ID, {
                ...NON_DEBUG_ROOM,
                gameState: {
                    combat: {
                        attacker: 'player1',
                        defender: 'player2',
                        turn: 'player1',
                        initialStats: {
                            attacker: { ...PLAYER_1.stats },
                            defender: { ...PLAYER_2.stats },
                        },
                    },
                    players: [PLAYER_1, PLAYER_2],
                },
            });

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            jest.spyOn(Math, 'random').mockReturnValue(ESCAPE_PERCENTAGE - 0.1);
            const result = combatService.handleEscape(PLAYER_1, PLAYER_2, ROOM_ID);
            expect(result.message).toBe(CombatResults.ESCAPE_SUCCEEDED);
        });

        it('should handle escape failure', () => {
            gameRoomService.rooms.set(ROOM_ID, {
                ...NON_DEBUG_ROOM,
                gameState: {
                    combat: {
                        attacker: 'player1',
                        defender: 'player2',
                        turn: 'player1',
                        initialStats: {
                            attacker: { ...PLAYER_1.stats },
                            defender: { ...PLAYER_2.stats },
                        },
                    },
                    players: [PLAYER_1, PLAYER_2],
                },
            });

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            jest.spyOn(Math, 'random').mockReturnValue(ESCAPE_PERCENTAGE + 0.1);
            const result = combatService.handleEscape(PLAYER_1, PLAYER_2, ROOM_ID);
            expect(result.message).toBe(CombatResults.ESCAPE_FAILED);
        });
    });

    describe('attack', () => {
        it('should calculate attack result correctly', () => {
            gameRoomService.rooms.set(ROOM_ID, {
                ...NON_DEBUG_ROOM,
                gameState: {
                    combat: {
                        attacker: 'player1',
                        defender: 'player2',
                        turn: 'player1',
                        initialStats: {
                            attacker: { ...PLAYER_1.stats },
                            defender: { ...PLAYER_2.stats },
                        },
                    },
                    players: [PLAYER_1, PLAYER_2],
                },
            });

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            jest.spyOn(Math, 'random').mockReturnValue(0.5);

            const result = combatService['attack'](PLAYER_1, PLAYER_2, ROOM_ID);
            expect(result.damage).toBeDefined();
            expect(result.attackResult).toBeDefined();
            expect(result.diceAttackValue).toBeDefined();
            expect(result.diceDefenseValue).toBeDefined();
        });
    });

    describe('isIce', () => {
        it('should apply ice debuff if player is on ice tile', () => {
            const player1 = cloneDeep(PLAYER_1);
            const room = cloneDeep(NON_DEBUG_ROOM);
            gameRoomService.rooms.set(ROOM_ID, {
                ...room,
                gameState: {
                    players: [player1, PLAYER_2],
                },
                map: {
                    board: [[{ tile: TileTypes.ICE, player: player1, item: { name: '', description: '' } }]],
                    name: 'test',
                    description: 'test',
                    imagePayload: 'test',
                    gameMode: 'CTF',
                    gridSize: 10,
                    isHidden: true,
                    lastModified: '',
                    _id: FAKE_ID,
                },
                isDebug: false,
            });

            combatService.startCombat(player1.id, PLAYER_2.id, ROOM_ID);
            const roomPlayer1 = room.players.find((player) => player.id === player1.id);
            expect(roomPlayer1.isIceApplied).toBe(true);
        });

        it('should not apply ice debuff if player is not on ice tile', () => {
            const player1 = cloneDeep(PLAYER_1);
            const room = cloneDeep(NON_DEBUG_ROOM);
            gameRoomService.rooms.set(ROOM_ID, {
                ...room,
                gameState: {
                    players: [player1],
                },
                map: {
                    board: [[{ tile: TileTypes.DEFAULT, player: player1, item: { name: '', description: '' } }]],
                    name: 'test',
                    description: 'test',
                    imagePayload: 'test',
                    gameMode: 'CTF',
                    gridSize: 10,
                    isHidden: true,
                    lastModified: '',
                    _id: FAKE_ID,
                },
                isDebug: false,
            });

            combatService.startCombat(player1.id, PLAYER_2.id, ROOM_ID);
            const roomPlayer1 = room.players.find((player) => player.id === player1.id);
            expect(roomPlayer1.isIceApplied).toBe(false);
        });
    });

    describe('rollDice', () => {
        it('should return MAX_STAT if debug mode is on and it is an attack', () => {
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            const result = combatService['rollDice'](10, true, true);
            expect(result).toBe(MAX_STAT);
        });

        it('should return 1 if debug mode is on and it is not an attack', () => {
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            const result = combatService['rollDice'](10, true, false);
            expect(result).toBe(1);
        });

        it('should return a random number between 1 and numDice if debug mode is off', () => {
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            jest.spyOn(Math, 'random').mockReturnValue(0.5);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            const result = combatService['rollDice'](10, false, true);
            expect(result).toBeGreaterThanOrEqual(1);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(result).toBeLessThanOrEqual(10);
        });
    });

    describe('escape', () => {
        it('should return success based on ESCAPE_PERCENTAGE', () => {
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            jest.spyOn(Math, 'random').mockReturnValue(ESCAPE_PERCENTAGE - 0.1);
            const result = combatService['escape']();
            expect(result.success).toBe(true);

            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            jest.spyOn(Math, 'random').mockReturnValue(ESCAPE_PERCENTAGE + 0.1);
            const result2 = combatService['escape']();
            expect(result2.success).toBe(false);
        });
    });

    describe('endCombat', () => {
        it('should end combat and reset stats', () => {
            const playerWithIce = { ...PLAYER_1, isIceApplied: true };
            const room = cloneDeep(NON_DEBUG_ROOM);
            room.players.push(playerWithIce);
            gameRoomService.rooms.set(ROOM_ID, {
                ...room,
                gameState: {
                    combat: {
                        attacker: 'player1',
                        defender: 'player2',
                        turn: 'player1',
                        initialStats: {
                            attacker: { ...playerWithIce.stats },
                            defender: { ...PLAYER_2.stats },
                        },
                    },
                    players: [playerWithIce, PLAYER_2],
                },
                isDebug: false,
            });

            combatService['endCombat'](ROOM_ID, 'player1', 'player2');
            const roomPlayerWithIce = room.players.find((player) => player.id === playerWithIce.id);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(roomPlayerWithIce.stats.attack).toBe(10);
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            expect(roomPlayerWithIce.stats.defense).toBe(10);
            expect(roomPlayerWithIce.isIceApplied).toBe(false);
        });
    });

    describe('findNextPlayerPosition', () => {
        it('should return the same position if it is not occupied', () => {
            const newStartingPosition = { x: 1, y: 2 };
            const result = combatService.findNextPlayerPosition(newStartingPosition, ROOM_ID);
            // eslint-disable-next-line max-lines
            expect(result).toEqual(newStartingPosition);
        });

        it('should return a new position if the starting position is occupied', () => {
            const newStartingPosition = { x: 1, y: 1 };
            const occupiedPlayer = { ...PLAYER_1 };
            gameRoomService.rooms.set(ROOM_ID, {
                ...DEFAULT_ROOM_MOCK,
                gameState: {
                    players: [occupiedPlayer, PLAYER_2],
                },
            });

            const result = combatService.findNextPlayerPosition(newStartingPosition, ROOM_ID);
            expect(result).not.toEqual(newStartingPosition);
        });

        it('should return null if the starting position is null or undefined', () => {
            expect(combatService.findNextPlayerPosition(null, ROOM_ID)).toBeNull();
            expect(combatService.findNextPlayerPosition(undefined, ROOM_ID)).toBeNull();
        });

        it('should return a valid position even if some directions are out of bounds', () => {
            const newStartingPosition = { x: 0, y: 0 };
            gameRoomService.rooms.set(ROOM_ID, {
                ...DEFAULT_ROOM_MOCK,
                gameState: {
                    players: [PLAYER_1],
                },
            });

            const result = combatService.findNextPlayerPosition(newStartingPosition, ROOM_ID);
            expect(result).toEqual({ x: 1, y: 0 });
        });
    });
});
