import { Game, GameDocument } from '@app/model/database/game';
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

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
                const savedGame = new this.gameModel(gameData);
                await savedGame.save();
                this.logger.log('Game saved successfully.');
            } catch (error) {
                this.logger.error('Error saving the game:', error);
                errors.push('Error saving the game to the database.');
            }
        }

        return errors;
    }

    async validateGameMapFromFrontend(gameData: any): Promise<string[]> {
        const errors: string[] = [];
        const { board, gridSize } = gameData;
        const [rows, cols] = gridSize.split('x').map(Number);

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const tile = board[row][col];
                if (tile.tile.name === 'Porte' || tile.tile.name === 'PorteOuverte') {
                    console.log(tile.tile.name);
                    const isValidDoor = this.isDoorValid(board, row, col);
                    if (!isValidDoor) {
                        errors.push(`Invalid door placement at row ${row}, col ${col}.`);
                    }
                }
            }
        }

        // 2. No terrain tile is inaccessible
        if (!this.areTerrainsAccessible(board)) {
            errors.push('Some basic tiles are inaccessible.');
        }

        // 3. More than 50% of the map must be terrain tiles
        const terrainPercentage = this.calculateTerrainPercentage(board);
        if (terrainPercentage <= 50) {
            errors.push(`Terrain tiles occupy only ${terrainPercentage}% of the map.`);
        }

        // 4. All starting points have been placed
        if (!this.allStartingPointsPlaced(gameData)) {
            errors.push('Not all starting points have been placed.');
        }

        // 5. Correct number of items placed for map size
        if (!this.correctNumberOfItemsPlaced(gameData)) {
            errors.push('Incorrect number of items placed for map size.');
        }

        // 6. Flag must be placed if applicable
        if (gameData.gameMode === 'CTF' && !this.isFlagPlaced(board)) {
            errors.push('Flag not placed for Capture The Flag mode.');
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
        // BFS or DFS to ensure all terrain tiles are connected
        // Implement the logic here (left as an exercise or can be added later)
        return true; // Placeholder
    }

    private calculateTerrainPercentage(board: any[][]): number {
        const terrain = ['TuileDeBase', 'Glace', 'Eau', 'PorteOuverte', 'Porte'];
        const totalTiles = board.length * board[0].length;
        const terrainTiles = board.flat().filter((tile) => terrain.includes(tile.tile.name)).length;
        return (terrainTiles / totalTiles) * 100;
    }

    private allStartingPointsPlaced(game: GameDocument): boolean {
        const gameSettings = ['10x10', '15x15', '20x20'];

        return true; // Placeholder
    }

    private correctNumberOfItemsPlaced(game: GameDocument): boolean {
        // Logic to validate number of items for map size
        return true; // Placeholder
    }

    private isFlagPlaced(board: any[][]): boolean {
        return board.flat().some((tile) => tile.item?.name === 'Flag');
    }
}
