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

    it('validateGameMap() should succeed if service able to validate and add the game', async () => {
        boardService.validateAndSaveGame.resolves();
       
        const res = {} as unknown as Response;
        res.status = (code) => {
            console.log(res);
            expect(code).toEqual(HttpStatus.CREATED);
            return res;
        };
        res.send = () => res;

        await controller.validateGameMap(gameData, res);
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


});
