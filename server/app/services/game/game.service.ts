import { Game, GameDocument } from '@app/model/database/game';
import { BoardCellDto } from '@app/model/dto/boardcell.dto';
import { GameDto } from '@app/model/dto/game.dto';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

const ITEMS_SP_FOR_TEN = 2;
const ITEMS_SP_FOR_FIFTEEN = 4;
const ITEMS_SP_FOR_TWENTY = 6;

const gridSizeItems = new Map<string, number>([
    ['10', ITEMS_SP_FOR_TEN],
    ['15', ITEMS_SP_FOR_FIFTEEN],
    ['20', ITEMS_SP_FOR_TWENTY],
]);
const percentageAccepted = 50;

@Injectable()
export class BoardService {
    constructor(
        @InjectModel(Game.name) public gameModel: Model<GameDocument>,
        private readonly logger: Logger,
    ) {
        this.logger.log('BoardService initialized.');
    }

    async getAllGames(): Promise<GameDto[]> {
        const games = await this.gameModel.find();
        if (!games || games.length === 0) {
            throw new HttpException('No games found', HttpStatus.NOT_FOUND);
        }
        return games;
    }

    async getGameById(id: string): Promise<GameDto> {
        const game = await this.gameModel.findById(id);
        if (!game) {
            this.logger.warn(`Game with ID ${id} not found`);
            throw new HttpException('Game not found', HttpStatus.NOT_FOUND);
        }
        return game;
    }

    async deleteGameById(id: string): Promise<void> {
        const game = await this.gameModel.findById(id);

        if (!game) {
            this.logger.warn(`Game with ID ${id} not found`);
            throw new HttpException('Game not found', HttpStatus.NOT_FOUND);
        }

        await this.gameModel.deleteOne({ _id: id });
        this.logger.log(`Game with ID ${id} has been deleted`);
    }

    async toggleGameVisibility(id: string): Promise<GameDto> {
        const game = await this.gameModel.findById(id);

        if (!game) {
            this.logger.warn(`Game with ID ${id} not found`);
            throw new HttpException('Game not found', HttpStatus.NOT_FOUND);
        }

        game.isHidden = !game.isHidden;
        await game.save();
        return game;
    }

    async validateAndSaveGame(gameData: GameDto): Promise<string[]> {
        const errors: string[] = await this.validateGameMapFromFrontend(gameData);

        if (errors.length === 0) {
            try {
                const savedGame = new this.gameModel(gameData);
                await savedGame.save();
                this.logger.log('Game saved successfully.');
                throw new HttpException('Game created', HttpStatus.CREATED);
            } catch (error) {
                this.logger.error('Error saving the game:', error);
                throw new HttpException('Error saving the game to the database.', HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }

        return errors;
    }
    async validateGameMapFromFrontend(gameData: GameDto): Promise<string[]> {
        const errors: string[] = [];
        const board = gameData.board;
        const rows = gameData.gridSize;
        const cols = gameData.gridSize;

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const tile = board[row]?.[col]?.tile;
                if (tile?.name === 'Porte' || tile?.name === 'PorteOuverte') {
                    const isValidDoor = this.isDoorValid(board, row, col);
                    if (!isValidDoor) {
                        errors.push(`Invalid door placement at row ${row + 1}, col ${col + 1}.`);
                    }
                }
            }
        }

        if (!this.areTerrainsAccessible(board)) {
            errors.push('Some tiles are inaccessible.');
        }

        const terrainPercentage = this.calculateTerrainPercentage(board);
        if (terrainPercentage <= percentageAccepted) {
            errors.push(`Terrain tiles occupy only ${terrainPercentage}% of the map.`);
        }

        if (!this.allStartingPointsPlaced(gameData)) {
            errors.push('Not all starting points have been placed.');
        }

        if (!this.correctNumberOfItemsPlaced(gameData)) {
            errors.push('Incorrect number of items placed for map size.');
        }

        if (gameData.gameMode === 'CTF' && !this.isFlagPlaced(board)) {
            errors.push('Flag not placed for Capture The Flag mode.');
        }

        if (!this.validateItems(board)) {
            errors.push('Items cannot be placed on wall tiles');
        }

        if (errors.length > 0) {
            this.logger.log(errors);
            throw new HttpException(errors, HttpStatus.BAD_REQUEST);
        }

        return errors;
    }

    async modifyGame(gameId: string, updatedData: GameDto): Promise<string[]> {
        const errors: string[] = [];

        const validationErrors = await this.validateGameMapFromFrontend(updatedData);
        if (validationErrors.length > 0) {
            throw new HttpException(validationErrors, HttpStatus.BAD_REQUEST);
        }

        try {
            const existingGame = await this.gameModel.findOneAndUpdate(
                { _id: gameId },
                {
                    $set: {
                        name: updatedData.name,
                        description: updatedData.description,
                        gameMode: updatedData.gameMode,
                        isHidden: updatedData.isHidden,
                        gridSize: updatedData.gridSize,
                        imagePayload: updatedData.imagePayload,
                        board: updatedData.board,
                        lastModified: new Date().toISOString(),
                    },
                },
                { new: true, upsert: false },
            );

            if (!existingGame) {
                this.logger.error(`Game with ID ${gameId} not found.`);
                throw new HttpException('Game not found.', HttpStatus.NOT_FOUND);
            }

            this.logger.log(`Game with ID ${gameId} updated successfully.`);
        } catch (error) {
            this.logger.error('Error updating the game:', error);
            throw new HttpException('Error updating the game in the database.', HttpStatus.INTERNAL_SERVER_ERROR);
        }

        return errors;
    }

    private isDoorValid(board: BoardCellDto[][], row: number, col: number): boolean {
        const wall = 'Mur';
        const terrain = ['TuileDeBase', 'Glace', 'Eau'];

        const isValidRow = row >= 0 && row < board.length;
        const isValidCol = col >= 0 && col < board[0].length;

        if (!isValidRow || !isValidCol) {
            return false;
        }

        const horizontalValid =
            board[row]?.[col - 1]?.tile?.name === wall &&
            board[row]?.[col + 1]?.tile?.name === wall &&
            terrain.includes(board[row - 1]?.[col]?.tile?.name) &&
            terrain.includes(board[row + 1]?.[col]?.tile?.name);

        const verticalValid =
            board[row - 1]?.[col]?.tile?.name === wall &&
            board[row + 1]?.[col]?.tile?.name === wall &&
            terrain.includes(board[row]?.[col - 1]?.tile?.name) &&
            terrain.includes(board[row]?.[col + 1]?.tile?.name);

        return horizontalValid || verticalValid;
    }

    private areTerrainsAccessible(board: BoardCellDto[][]): boolean {
        const rows = board.length;
        const cols = board[0].length;
        const validTerrains = new Set(['Eau', 'Glace', 'TuileDeBase', 'Porte', 'PorteOuverte']);

        const dfs = (x: number, y: number, visitedCells: Set<string>) => {
            visitedCells.add(`${x},${y}`);
            const directions = [
                [0, 1],
                [1, 0],
                [0, -1],
                [-1, 0],
            ];

            for (const [dx, dy] of directions) {
                const newX = x + dx;
                const newY = y + dy;

                if (
                    newX >= 0 &&
                    newX < rows &&
                    newY >= 0 &&
                    newY < cols &&
                    validTerrains.has(board[newX][newY]?.tile?.name) &&
                    !visitedCells.has(`${newX},${newY}`)
                ) {
                    dfs(newX, newY, visited);
                }
            }
        };

        let startX = -1;
        let startY = -1;

        const terrainSet = new Set<string>();
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const itemName = board[i][j]?.item?.name;
                const tileName = board[i][j]?.tile?.name;
                if (itemName.includes('StartingPoint')) {
                    startX = i;
                    startY = j;
                }
                if (validTerrains.has(tileName)) {
                    terrainSet.add(`${i},${j}`);
                }
            }
        }

        if (startX === -1 || startY === -1) {
            return false;
        }

        if (terrainSet.size === 0) {
            return false;
        }

        const visited = new Set<string>();
        dfs(startX, startY, visited);

        for (const tile of terrainSet) {
            if (!visited.has(tile)) {
                return false;
            }
        }

        return true;
    }

    private calculateTerrainPercentage(board: BoardCellDto[][]): number {
        const oneHundred = 100;
        const terrain = ['TuileDeBase', 'Glace', 'Eau', 'PorteOuverte', 'Porte'];
        const totalTiles = board.length * board[0].length;
        const terrainTiles = board.flat().filter((tile) => terrain.includes(tile.tile.name)).length;
        return (terrainTiles / totalTiles) * oneHundred;
    }

    private allStartingPointsPlaced(game: GameDto): boolean {
        const requiredStartingPoints = gridSizeItems.get(game.gridSize.toString());
        const actualStartingPoints = game.board.flat().filter((tile) => tile.item?.name.includes('StartingPoint')).length;
        return actualStartingPoints === requiredStartingPoints;
    }

    private correctNumberOfItemsPlaced(game: GameDto): boolean {
        const requiredItems = gridSizeItems.get(game.gridSize.toString());
        const actualItems = game.board
            .flat()
            .filter((tile) => tile.item && tile.item?.name.includes('StartingPoint') && !tile.item?.name.includes('flag')).length;
        return actualItems === requiredItems;
    }

    private isFlagPlaced(board: BoardCellDto[][]): boolean {
        return board.flat().some((tile) => tile.item?.name.includes('flag'));
    }

    private validateItems(board: BoardCellDto[][]): boolean {
        for (const row of board) {
            for (const cell of row) {
                if (cell.tile.name.includes('Mur') && !cell.item.name.includes('')) {
                    return false;
                }
            }
        }
        return true;
    }
}
