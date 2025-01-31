import { Game, GameDocument } from '@app/model/database/game';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

const GridSizeItems: Record<number, number> = {
    10: 2,
    15: 4,
    20: 6,
};

@Injectable()
export class BoardService {

    constructor(
        @InjectModel(Game.name) public gameModel: Model<GameDocument>,
        private readonly logger: Logger,
    ) {
        this.logger.log('BoardService initialized.');
    }

    async validateAndSaveGame(gameData: any): Promise<string[]> {
        const errors: string[] = await this.validateGameMapFromFrontend(gameData);

        if (errors.length === 0) {
            try {
                const existingGame = await this.gameModel.findOne({ name: gameData.name });
                if (existingGame) {
                    errors.push('Le nom est déjà pris.');
                    return errors;
                }
                const savedGame = new this.gameModel(gameData);
                await savedGame.save();
                this.logger.log('Game saved successfully.');
            } catch (error) {
                this.logger.error('Error saving the game:', error);
                throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        return errors;
    }

    async validateGameMapFromFrontend(gameData: any): Promise<string[]> {
        const errors: string[] = [];
        const board  = gameData.board;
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
        if (terrainPercentage <= 50) {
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
            throw new HttpException(errors, HttpStatus.BAD_REQUEST);
        }

        return errors;
    }

    async modifyGame(gameId: string, updatedData: any): Promise<string[]> {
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
                { new: true, upsert: false }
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



    private isDoorValid(board: any[][], row: number, col: number): boolean {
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


    private areTerrainsAccessible(board: any[][]): boolean {
        const rows = board.length;
        const cols = board[0].length;
        const validTerrains = new Set(['Eau', 'Glace', 'TuileDeBase', 'Porte', 'PorteOuverte']);

        const dfs = (x: number, y: number, visited: Set<string>) => {
            visited.add(`${x},${y}`);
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
                    !visited.has(`${newX},${newY}`)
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


    private calculateTerrainPercentage(board: any[][]): number {
        const terrain = ['TuileDeBase', 'Glace', 'Eau'];
        const totalTiles = board.length * board[0].length;
        const terrainTiles = board.flat().filter((tile) => terrain.includes(tile.tile.name)).length;
        return (terrainTiles / totalTiles) * 100;
    }

    private allStartingPointsPlaced(game: GameDocument): boolean {
        const requiredStartingPoints = GridSizeItems[game.gridSize as keyof typeof GridSizeItems];
        const actualStartingPoints = game.board.flat().filter((tile) => tile.item?.name.includes('StartingPoint')).length;
        return actualStartingPoints === requiredStartingPoints;
    }


    private correctNumberOfItemsPlaced(game: GameDocument): boolean {
        const requiredItems = GridSizeItems[game.gridSize as keyof typeof GridSizeItems];
        const actualItems = game.board.flat().filter((tile) => tile.item && tile.item?.name.includes('StartingPoint')
        && !tile.item?.name.includes('flag')).length;
        return actualItems === requiredItems;
    }

    private isFlagPlaced(board: any[][]): boolean {
        return board.flat().some((tile) => tile.item?.name.includes('flag'));
    }

    private validateItems(board: any[][]): boolean {
        for (let rowIndex = 0; rowIndex < board.length; rowIndex++) {
            for (let colIndex = 0; colIndex < board[rowIndex].length; colIndex++) {
                const cell = board[rowIndex][colIndex];
                if (cell.tile.name.includes('Mur') && !cell.item.name.includes("")) {
                    return false;
                }
            }
        }
        return true;
    }

}
