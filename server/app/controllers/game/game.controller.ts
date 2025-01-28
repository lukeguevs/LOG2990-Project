import { GameDto } from '@app/model/dto/game.dto';
import { BoardService } from '@app/services/game/game.service';
import { Body, Controller, Delete, Get, HttpStatus, Logger, Param, Patch, Post, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller('game')
export class BoardController {
    private readonly logger = new Logger(BoardController.name);

    constructor(private readonly boardService: BoardService) {}

    @Get()
    async getAllGames(@Res() response: Response): Promise<void> {
        try {
            const games = await this.boardService.getAllGames();
            response.status(HttpStatus.OK).json(games);
        } catch (error) {
            this.logger.error('Error fetching games', error.stack);
            response.status(HttpStatus.INTERNAL_SERVER_ERROR).send('Internal server error');
        }
    }

    @Get(':id')
    async getGame(@Param('id') id: string, @Res() response: Response): Promise<void> {
        try {
            const game = await this.boardService.getGameById(id);
            response.status(HttpStatus.OK).json(game);
        } catch (error) {
            this.logger.error(`Error fetching game with ID ${id}`, error.stack);
            response.status(HttpStatus.NOT_FOUND).send('Game not found');
        }
    }

    @Post()
    async validateGameMap(@Body() gameData: GameDto, @Res() response: Response): Promise<void> {
        try {
            const validationResult = await this.boardService.validateAndSaveGame(gameData);
            response.status(HttpStatus.CREATED).json(validationResult);
        } catch (error) {
            this.logger.error('Error validating game map', error.stack);
            response.status(HttpStatus.BAD_REQUEST).send('Bad request');
        }
    }

    @Patch(':id')
    async editingGame(@Body() gameData: GameDto, @Param('id') id: string, @Res() response: Response): Promise<void> {
        try {
            this.logger.log(`Editing game with ID: ${id}`);
            const result = await this.boardService.modifyGame(id, gameData);
            response.status(HttpStatus.OK).json(result);
        } catch (error) {
            this.logger.error(`Error editing game with ID ${id}`, error.stack);
            response.status(HttpStatus.INTERNAL_SERVER_ERROR).send('Internal server error');
        }
    }

    @Delete(':id')
    async deleteGame(@Param('id') id: string, @Res() response: Response): Promise<void> {
        try {
            await this.boardService.deleteGameById(id);
            response.status(HttpStatus.NO_CONTENT).send();
        } catch (error) {
            this.logger.error(`Error deleting game with ID ${id}`, error.stack);
            response.status(HttpStatus.INTERNAL_SERVER_ERROR).send('Internal server error');
        }
    }

    @Patch('isHidden/:id')
    async updateVisibility(@Param('id') id: string, @Res() response: Response): Promise<void> {
        try {
            const game = await this.boardService.toggleGameVisibility(id);
            response.status(HttpStatus.OK).json(game);
        } catch (error) {
            this.logger.error(`Error updating visibility of game with ID ${id}`, error.stack);
            response.status(HttpStatus.INTERNAL_SERVER_ERROR).send('Internal server error');
        }
    }
}
