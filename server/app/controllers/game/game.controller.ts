import { GameDto } from '@app/model/dto/game.dto';
import { BoardService } from '@app/services/game/game.service';
import { Body, Controller, Get, Logger, Post } from '@nestjs/common';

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
}
