import { gameData, validGameId } from '@app/controllers/game/game.data.mock';
import { Game } from '@app/model/database/game';
import { BoardService } from '@app/services/game/game.service';
import { HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Response } from 'express';
import { createStubInstance, SinonStubbedInstance } from 'sinon';
import { BoardController } from './game.controller';

describe('BoardController', () => {
    let controller: BoardController;
    let boardService: SinonStubbedInstance<BoardService>;

    beforeEach(async () => {
        boardService = createStubInstance(BoardService);
        const module: TestingModule = await Test.createTestingModule({
            controllers: [BoardController],
            providers: [
                {
                    provide: BoardService,
                    useValue: boardService,
                },
            ],
        }).compile();

        controller = module.get<BoardController>(BoardController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    it('getAllGames() should return all games', async () => {
        const fakeGames = [new Game(), new Game()];

        boardService.getAllGames.resolves(fakeGames);

        const res = {} as unknown as Response;

        res.status = (code) => {
            expect(code).toEqual(HttpStatus.OK);
            return res;
        };
        res.json = (games) => {
            expect(games).toEqual(fakeGames);
            return res;
        };

        await controller.getAllGames(res);
    });

    it('getAllGames() should return INTERNAL_SERVER_ERROR when service unable to fetch games', async () => {
        boardService.getAllGames.rejects();

        const res = {} as unknown as Response;
        res.status = (code) => {
            expect(code).toEqual(HttpStatus.INTERNAL_SERVER_ERROR);
            return res;
        };
        res.send = () => res;

        await controller.getAllGames(res);
    });

    it('getGame() should return the game', async () => {
        const fakeGame = new Game();
        boardService.getGameById.resolves(fakeGame);

        const res = {} as unknown as Response;
        res.status = (code) => {
            expect(code).toEqual(HttpStatus.OK);
            return res;
        };
        res.json = (courses) => {
            expect(courses).toEqual(fakeGame);
            return res;
        };

        await controller.getGame('', res);
    });

    it('getGame() should return NOT_FOUND when service unable to fetch the game', async () => {
        boardService.getGameById.rejects();

        const res = {} as unknown as Response;
        res.status = (code) => {
            expect(code).toEqual(HttpStatus.NOT_FOUND);
            return res;
        };
        res.send = () => res;

        await controller.getGame('', res);
    });

    it('validateGameMap() should succeed if service is able to validate and add the game', async () => {
        boardService.validateAndSaveGame.resolves();

        const res = {
            status: jest.fn().mockReturnThis(),
            send: jest.fn().mockReturnThis(),
        } as unknown as Response;

        await controller.validateGameMap(gameData, res);
        expect(res.status).toHaveBeenCalledWith(HttpStatus.CREATED);
        expect(res.send).toHaveBeenCalledTimes(1);
    });

    it('validateGameMap() should return BAD_REQUEST when the game is not validated', async () => {
        boardService.validateAndSaveGame.rejects();

        const res = {} as unknown as Response;
        res.status = (code) => {
            expect(code).toEqual(HttpStatus.BAD_REQUEST);
            return res;
        };
        res.send = () => res;

        await controller.validateGameMap(new Game(), res);
    });

    it('editingGame() should succeed if service able to modify the game', async () => {
        boardService.modifyGame.resolves();

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        } as unknown as Response;

        await controller.editingGame(gameData, validGameId, res);

        expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);

        expect(res.json).toHaveBeenCalled();
    });

    it('editingGame() should succeed if service able to modify the game', async () => {
        boardService.modifyGame.rejects();

        const res = {} as unknown as Response;
        res.status = (code) => {
            expect(code).toEqual(HttpStatus.NOT_FOUND);
            return res;
        };
        res.send = () => res;

        await controller.editingGame(new Game(), '', res);
    });

    it('deleteGame() should succeed if service able to delete the game', async () => {
        boardService.deleteGameById.resolves();

        const res = {} as unknown as Response;
        res.status = (code) => {
            expect(code).toEqual(HttpStatus.NO_CONTENT);
            return res;
        };
        res.send = () => res;

        await controller.deleteGame(validGameId, res);
    });

    it('deleteGame() should return NOT_FOUND when service cannot delete the game', async () => {
        boardService.deleteGameById.rejects();

        const res = {} as unknown as Response;
        res.status = (code) => {
            expect(code).toEqual(HttpStatus.NOT_FOUND);
            return res;
        };
        res.send = () => res;

        await controller.deleteGame('', res);
    });

    it('updateVisibility() should succeed if service able to update game visibility', async () => {
        boardService.toggleGameVisibility.resolves(gameData);

        const res = {} as unknown as Response;
        res.status = (code) => {
            expect(code).toEqual(HttpStatus.OK);
            return res;
        };
        res.json = (game) => {
            expect(game).toEqual(gameData);
            return res;
        };

        await controller.updateVisibility(validGameId, res);
    });

    it('updateVisibility() should return INTERNAL_SERVER_ERROR if service unable to update game visibility', async () => {
        boardService.toggleGameVisibility.rejects();
        const res = {} as unknown as Response;
        res.status = (code) => {
            expect(code).toEqual(HttpStatus.INTERNAL_SERVER_ERROR);
            return res;
        };
        res.send = (message) => {
            expect(message).toEqual('Internal server error');
            return res;
        };

        await controller.updateVisibility('', res);
    });
});
