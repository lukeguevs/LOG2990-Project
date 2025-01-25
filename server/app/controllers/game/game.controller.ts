import { GameDto } from '@app/model/dto/game.dto';
import { BoardService } from '@app/services/game/game.service';
import { Body, Controller, Delete, Get, HttpException, HttpStatus, Logger, Param, Patch, Post } from '@nestjs/common';

@Controller('game')
export class BoardController {
    private readonly logger = new Logger(BoardController.name);

    constructor(private readonly boardService: BoardService) {}

    @Get()
    async getAllGames(): Promise<GameDto[]> {
        try {
            const games = await this.boardService.gameModel.find();
            if (!games || games.length === 0) {
                throw new HttpException('No games found', HttpStatus.NOT_FOUND);
            }
            return games;
        } catch (error) {
            this.logger.error('Error fetching games', error.stack);
            throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Get(':id')
    async getGame(@Param('id') id: string): Promise<GameDto> {
        try {
            const game = await this.boardService.gameModel.findById(id);
            if (!game) {
                this.logger.warn(`Game with ID ${id} not found`);
                throw new HttpException('Game not found', HttpStatus.NOT_FOUND);
            }
            return game;
        } catch (error) {
            this.logger.error(`Error fetching game with ID ${id}`, error.stack);
            throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Post()
    async validateGameMap(@Body() gameData: any): Promise<string[]> {
        try {
            return this.boardService.validateAndSaveGame(gameData);
        } catch (error) {
            this.logger.error('Error validating game map', error.stack);
            throw new HttpException('Bad request', HttpStatus.BAD_REQUEST);
        }
    }

    @Patch(':id')
    async editingGame(@Body() gameData: any, @Param('id') id: string): Promise<string[]> {
        try {
            this.logger.log(`Editing game with ID: ${id}`);
            const result = await this.boardService.modifyGame(id, gameData);
            return result;
        } catch (error) {
            this.logger.error(`Error editing game with ID ${id}`, error.stack);
            throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Delete(':id')
    async deleteGame(@Param('id') id: string): Promise<void>{
        try {
            const game = await this.boardService.gameModel.findById(id);
            
            if (!game) {
                this.logger.warn(`Game with ID ${id} not found`);
                throw new HttpException('Game not found', HttpStatus.NOT_FOUND);
            }
    
            await this.boardService.gameModel.deleteOne({ _id: id });
            this.logger.log(`Game with ID ${id} has been deleted`);
    
        } catch (error) {
            this.logger.error(`Error deleting game with ID ${id}`, error.stack);
            throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Patch('isHidden/:id')
    async updateVisibility(@Param('id') id: string): Promise<GameDto>{
        try {
            const game = await this.boardService.gameModel.findById(id);
            
            if (!game) {
                this.logger.warn(`Game with ID ${id} not found`);
                throw new HttpException('Game not found', HttpStatus.NOT_FOUND);
            }
            game.isHidden = !game.isHidden;
            await game.save();
            return game;
        } catch (error) {
            this.logger.error(`Error deleting game with ID ${id}`, error.stack);
            throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
        }
        
    }
    
}
