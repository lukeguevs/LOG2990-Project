import { TestBed } from '@angular/core/testing';
import { GridGame } from '@app/classes/grid';
import { GridVerifier } from '@app/classes/gridVerifier';
import { GameSizes, ItemTypes, TileTypes } from '@common/constants';

describe('GridVerifier', () => {
    let game: GridGame;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [GridVerifier],
        });
        game = new GridGame(GameSizes.SMALL, 'Classic');

        game.grid[0][0].item.name = ItemTypes.STARTING_POINT;
        game.grid[0][1].item.name = ItemTypes.STARTING_POINT;
        game.grid[0][2].item.name = ItemTypes.ITEM;
        game.grid[0][3].item.name = ItemTypes.ITEM;
    });

    describe('validateGameMapFromFrontend', () => {
        it('should return no errors for a valid game map', () => {
            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors).toBe('');
        });

        it('should return an error if terrain percentage is less than 50%', () => {
            for (const row of game.grid) {
                for (const col of row) {
                    col.tile = TileTypes.WALL;
                }
            }

            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors.includes('Les tuiles de terrain occupent seulement')).toBeTruthy();
        });

        it('should return an error if not all items are placed', () => {
            game.grid[0][3].item.name = '';

            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors).toContain('Pas tous les items ont été placés.');
        });

        it('should return an error if the tiles are not valid in door placement validation', () => {
            const errors = GridVerifier['isDoorValid'](game.grid, game.grid.length + 1, game.grid.length + 1);
            expect(errors).toContain('Les portes DOIVENT avoir des murs collés SEULEMENT sur un axe');
        });

        it('should return an error if not all starting points are placed', () => {
            game.grid[0][1].item.name = '';

            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors).toContain('Pas tous les points de départ ont été placés.');
        });

        it('should return an error if the flag is not placed in CTF mode', () => {
            game.gameMode = 'CTF';
            game.grid[2][3].item.name = '';

            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors).toContain("Le drapeau n'a pas été placé");
        });

        it('should return an error if items are placed on wall tiles', () => {
            game.grid[0][0].tile = TileTypes.WALL;

            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors).toContain('Les items ne peuvent pas être placés sur des tuiles de mur');
        });

        describe('areDoorsValid', () => {

            it('should validate a horizontally valid door', () => {
                game.grid[1][1].tile = TileTypes.DOOR;
                game.grid[1][0].tile = TileTypes.WALL;
                game.grid[1][2].tile = TileTypes.WALL;
                expect(GridVerifier['areDoorsValid'](game)).toBeTrue();
            })

            it('should valide a vertically valid door', () => {
                game.grid[1][1].tile = TileTypes.DOOR;
                game.grid[0][1].tile = TileTypes.WALL;
                game.grid[2][1].tile = TileTypes.WALL;
                expect(GridVerifier['areDoorsValid'](game)).toBeTrue();
            })

        })

        it('should return an error if door is on the edge of the board', () => {
            game.grid[0][0].tile = TileTypes.DOOR;

            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors).toContain('Les portes DOIVENT avoir des murs collés SEULEMENT sur un axe');
        });

        it('should return an error if door has walls on both its axes', () => {
            game.grid[1][0].tile = TileTypes.DOOR;
            game.grid[1][1].tile = TileTypes.DOOR;
            game.grid[1][2].tile = TileTypes.WALL;
            game.grid[0][1].tile = TileTypes.DOOR;
            game.grid[2][1].tile = TileTypes.DOOR;

            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors).toContain('Les portes DOIVENT avoir des murs collés SEULEMENT sur un axe');
        });
    });

    describe('calculateTerrainPercentage', () => {
        it('should return 100% if all tiles are terrain', () => {
            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors).toBe('');
        });
    });

    describe('areTerrainsAccessible', () => {
        it('should return no errors if all terrains are accessible', () => {
            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors).toBe('');
        });

        it('should return an error if not all terrains are accessible', () => {
            game.grid[9][9].tile = TileTypes.ICE;
            game.grid[9][8].tile = TileTypes.WALL;
            game.grid[8][9].tile = TileTypes.WALL;
            game.grid[8][8].tile = TileTypes.WALL;
            const errors = GridVerifier.validateGameMapFromFrontend(game);
            expect(errors).toBe('Pas toutes les tuiles sont accessibles.\n');
        });
    });
});
