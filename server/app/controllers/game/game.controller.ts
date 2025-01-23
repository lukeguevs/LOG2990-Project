import { GameDto } from '@app/model/dto/game.dto';
import { BoardService } from '@app/services/game/game.service';
import { Body, Controller, Get, Logger, Param, Patch, Post } from '@nestjs/common';

@Controller('game')
export class BoardController {
    private readonly logger = new Logger(BoardController.name);

    constructor(private readonly boardService: BoardService) {}

    @Post()
    async createGame(@Body() createGameDto: GameDto): Promise<string> {
        try {
            await this.boardService.gameModel.create(createGameDto);
            this.logger.log('Game successfully created');
            return 'Game created successfully!';
        } catch (error) {
            this.logger.error('Error creating game', error.stack);
            throw error;
        }
    }

    @Get()
    async getAllGames(): Promise<GameDto[]> {
        try {
            return await this.boardService.gameModel.find();
        } catch (error) {
            this.logger.error('Error fetching games', error.stack);
            throw error;
        }
    }

    @Get(':id')
    async getGame(@Param('id') id: string): Promise<GameDto> {
        try {
            const game = await this.boardService.gameModel.findById(id);
            if (!game) {
                this.logger.warn(`Game with ID ${id} not found`);
                throw new Error('Game not found');
            }
            return game;
        } catch (error) {
            this.logger.error(`Error fetching game with ID ${id}`, error.stack);
            throw error;
        }
    }

    @Post('validate')
    async validateGameMap(@Body() gameData: any): Promise<string[]> {
        // this.logger.log('Game data received:', gameData);
        return this.boardService.validateAndSaveGame(gameData);
    }

    @Patch(':id')
    async editingGame(@Body() gameData: any, @Param('id') id: string): Promise<string[]> {
        this.logger.log(`Editing game with ID: ${id}`);
        return this.boardService.modifyGame(id, gameData);
    }
    
  
}
