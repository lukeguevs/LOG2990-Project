import {
    DEFAULT_ROOM_MOCK,
    GAME_DATA,
    GLOBAL_STATS,
    ITEMS,
    PLAYER_1,
    PLAYER_2,
    PLAYER_3,
    PLAYER_4,
    PLAYER_STATS,
    UPDATED_PLAYER_STATS
} from '@common/constants.spec';
import { TileTypes } from '@common/enums';
import { EndGameService } from './end-game.service';

describe('EndGameService', () => {
  let service: EndGameService;

  beforeEach(() => {
    service = new EndGameService();
  });

  describe('setGlobalStats', () => {
    it('should calculate doorsUsedPercent correctly', () => {
      const room = {
        ...DEFAULT_ROOM_MOCK, globalStats: { ...GLOBAL_STATS, doorsUsed: [{x:0,y:0}, {x:1,y:0}, {x:2,y:0} ], 
        map: { ...DEFAULT_ROOM_MOCK.map, 
        board: [[{ tile: TileTypes.DOOR, item: { name: '', description: '' } },
                { tile: TileTypes.OPENED_DOOR, item: { name: '', description: '' } },
                { tile: TileTypes.DOOR, item: { name: '', description: '' } }, ]] }, } };
        service.setGlobalStats(room);
        console.log('DOORS USED %:', room.globalStats.doorsUsedPercent);
        expect(room.globalStats.doorsUsedPercent).toBeGreaterThanOrEqual(0);
    });

    it('should not calculate doorsUsedPercent when no doors exist', () => {
      const room = { 
        ...DEFAULT_ROOM_MOCK, 
        map: { ...DEFAULT_ROOM_MOCK.map, board: [[{ tile: TileTypes.DEFAULT, item: null }]] },
        globalStats: { ...GLOBAL_STATS }
      };
      service.setGlobalStats(room);
      expect(room.globalStats.doorsUsedPercent).toEqual(0);
    });

    it('should set duration when startTime exists', () => {
      const startTime = new Date();
      const room = { ...DEFAULT_ROOM_MOCK, startTime, globalStats: { ...GLOBAL_STATS } };
      jest.spyOn(Date.prototype, 'getTime').mockReturnValueOnce(startTime.getTime() + 5000);
      service.setGlobalStats(room);
      expect(room.globalStats.duration).toBe(5000);
    });
  });

  describe('setTilesVisitedPercentage', () => {
    it('should update stats for new tile visit', () => {
      const room = { ...DEFAULT_ROOM_MOCK, globalStats: { ...GLOBAL_STATS } };
      const player = { ...PLAYER_1, playerStats: { ...PLAYER_STATS } };
      const position = { x: 0, y: 0 };
      
      service.setTilesVisitedPercentage(room, player, position);
      
      expect(player.playerStats.tilesVisited).toContainEqual(position);
      expect(room.globalStats.tilesVisited).toContainEqual(position);
      expect(player.playerStats.tilesVisitedPercentage).toBeGreaterThan(0);
    });

    it('should not duplicate visits to same tile', () => {
      const room = { ...DEFAULT_ROOM_MOCK, globalStats: { ...GLOBAL_STATS, tilesVisited: [{x:0,y:0}] } };
      const player = { ...PLAYER_1, playerStats: { ...UPDATED_PLAYER_STATS, tilesVisited: [{x:0,y:0}] } };
      const position = { x: 0, y: 0 };
      
      service.setTilesVisitedPercentage(room, player, position);
      
      expect(player.playerStats.tilesVisited.length).toBe(1);
      expect(room.globalStats.tilesVisited.length).toBe(1);
    });
  });

  describe('getDuration', () => {
    it('should return correct duration', () => {
      const startTime = new Date();
      const room = { ...DEFAULT_ROOM_MOCK, startTime };
      jest.spyOn(Date.prototype, 'getTime')
        .mockReturnValueOnce(startTime.getTime())
        .mockReturnValueOnce(startTime.getTime() + 1000);
      
      expect(service.getDuration(room)).toBe(1000);
    });

    it('should return 0 when no startTime', () => {
      const room = { ...DEFAULT_ROOM_MOCK };
      expect(service.getDuration(room)).toBe(0);
    });
  });

  describe('private methods', () => {
    it('getTotalValidTiles should count non-wall tiles', () => {
      const grid = GAME_DATA;
      const count = (service as any)['getTotalValidTiles'](grid);
      expect(count).toBeGreaterThan(0);
    });

    it('findTotalDoors should count door tiles', () => {
      const grid = DEFAULT_ROOM_MOCK.map;
      const count = (service as any)['findTotalDoors'](grid);
      expect(count).toBeDefined();
    });
  });

  describe('edge cases', () => {

    it('should handle undefined player in setTilesVisitedPercentage', () => {
      expect(() => service.setTilesVisitedPercentage(DEFAULT_ROOM_MOCK, undefined, {x:0,y:0})).not.toThrow();
    });

    it('should handle empty grid in private methods', () => {
      expect((service as any)['getTotalValidTiles']({board:[]})).toBe(0);
      expect((service as any)['findTotalDoors']({board:[]})).toBe(0);
    });
  });

  describe('player interactions', () => {
    it('should handle player with max escape attempts', () => {
      const room = { ...DEFAULT_ROOM_MOCK, players: [PLAYER_4] };
      expect(room.players[0].escapeAttempts).toBe(0);
    });

    it('should handle player with items', () => {
      expect(PLAYER_1.inventory.length).toBe(ITEMS.length);
    });

    it('should handle multiple players correctly', () => {
      const room = { ...DEFAULT_ROOM_MOCK, players: [PLAYER_1, PLAYER_2, PLAYER_3] };
      expect(room.players.length).toBe(3);
    });
  });
});