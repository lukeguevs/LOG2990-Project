import { Game, GameDocument } from '@app/model/database/game';
import { CreateGameDto } from '@app/model/dto/create-game.dto';
import { TileTypes, ItemTypes, GameModes } from '@common/constants';
import { BoardCell } from '@common/interfaces';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

const ITEMS_SP_FOR_TEN = 2;
const ITEMS_SP_FOR_FIFTEEN = 4;
const ITEMS_SP_FOR_TWENTY = 6;
const ERROR_CODE_MONGODB = 11000;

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
        this.logger.log('BoardService initialise.');
    }

    async getAllGames(): Promise<CreateGameDto[]> {
        const games = await this.gameModel.find();
        if (!games || games.length === 0) {
            throw new HttpException('Aucun jeu trouve', HttpStatus.NOT_FOUND);
        }
        return games;
    }

    async getGameById(id: string): Promise<CreateGameDto> {
        const game = await this.gameModel.findById(id);
        if (!game) {
            this.logger.warn(`Jeu avec ID ${id} pas trouve`);
            throw new HttpException('Le jeu est introuvable', HttpStatus.NOT_FOUND);
        }
        return game;
    }

    async deleteGameById(id: string): Promise<void> {
        const game = await this.gameModel.findById(id);

        if (!game) {
            this.logger.warn(`Jeu avec ID ${id} introuvable`);
            throw new HttpException('Le jeu est introuvable', HttpStatus.NOT_FOUND);
        }

        await this.gameModel.deleteOne({ _id: id });
        this.logger.log(`Jeu avec ID ${id} a ete supprime`);
    }

    async toggleGameVisibility(id: string): Promise<CreateGameDto> {
        const game = await this.gameModel.findById(id);

        if (!game) {
            this.logger.warn(`Jeu avec ID ${id} introuvable`);
            throw new HttpException('Le jeu est introuvable', HttpStatus.NOT_FOUND);
        }

        game.isHidden = !game.isHidden;
        await game.save();
        return game;
    }

    async validateAndSaveGame(gameData: CreateGameDto): Promise<string[]> {
        const errors: string[] = await this.validateGameMapFromFrontend(gameData);

        if (errors.length === 0) {
            try {
                const savedGame = new this.gameModel(gameData);
                await savedGame.save();
                this.logger.log('Jeu sauvegardé');
            } catch (error) {
                if (error.code === ERROR_CODE_MONGODB) {
                    this.logger.error(`Le jeu avec le nom "${gameData.name}" existe déjà.`);
                    throw new HttpException(`Un jeu avec le nom "${gameData.name}" existe déjà.`, HttpStatus.BAD_REQUEST);
                } else {
                    this.logger.error('Erreur lors de la sauvegarde', error);
                    throw new HttpException('Erreur lors de la sauvegarde du jeu', HttpStatus.INTERNAL_SERVER_ERROR);
                }
            }
        }
        return errors;
    }
    async validateGameMapFromFrontend(gameData: CreateGameDto): Promise<string[]> {
        const errors: string[] = [];
        const board = gameData.board;
        const rows = gameData.gridSize;
        const cols = gameData.gridSize;

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const tile = board[row]?.[col]?.tile;
                if (tile === TileTypes.DOOR || tile === TileTypes.OPENED_DOOR) {
                    const isValidDoor = this.isDoorValid(board, row, col);
                    if (!isValidDoor) {
                        errors.push(`Placement de porte invalide a ligne ${row + 1}, colonne ${col + 1}.`);
                    }
                }
            }
        }

        if (!this.areTerrainsAccessible(board)) {
            errors.push('Certaines tuiles sont inaccessibles');
        }

        const terrainPercentage = this.calculateTerrainPercentage(board);
        if (terrainPercentage <= percentageAccepted) {
            errors.push(`Tuiles de terrain occupent seulement ${terrainPercentage}% de la map.`);
        }

        if (!this.allStartingPointsPlaced(gameData)) {
            errors.push('Pas tous les points de departs ont ete placees');
        }

        if (!this.correctNumberOfItemsPlaced(gameData)) {
            errors.push("Pas assez d'items ont ete places");
        }

        if (gameData.gameMode === GameModes.CTF && !this.isFlagPlaced(board)) {
            errors.push('Flag pas place pour mode Capture The Flag.');
        }

        if (!this.validateItems(board)) {
            errors.push('les items ne peuvent pas etre sur des tuiles de Mur');
        }

        if (errors.length > 0) {
            this.logger.log(errors);
            throw new HttpException(errors, HttpStatus.BAD_REQUEST);
        }

        return errors;
    }

    async modifyGame(gameId: string, updatedData: CreateGameDto): Promise<string[]> {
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
                this.logger.error(`Jeu avec ID ${gameId} pas trouve. Le jeu a ete supprime.`);
                updatedData.lastModified = new Date().toISOString();
                const newGame = new this.gameModel(updatedData);
                await newGame.save();
                this.logger.log(`Jeu avec ID ${gameId} n'existait pas. Nouveau jeu sauvegarde avec succes.`);
            } else {
                this.logger.log(`Jeu avec ID ${gameId} modifie avec succes.`);
            }
        } catch (error) {
            this.logger.error('Erreur lors de la modification du jeu:', error);
            throw new HttpException('Erreur lors de la modification du jeu.', HttpStatus.INTERNAL_SERVER_ERROR);
        }

        return errors;
    }

    private isDoorValid(board: BoardCell[][], row: number, col: number): boolean {
        const terrain = [TileTypes.DEFAULT, TileTypes.ICE, TileTypes.WATER];

        const tileUp = (board[row - 1] as BoardCell[])[col].tile as TileTypes;
        const tileDown = (board[row + 1] as BoardCell[])[col].tile as TileTypes;
        const tileLeft = (board[row] as BoardCell[])[col - 1].tile as TileTypes;
        const tileRight = (board[row] as BoardCell[])[col + 1].tile as TileTypes;

        const horizontalValid = tileLeft === TileTypes.WALL && tileRight === TileTypes.WALL && terrain.includes(tileUp) && terrain.includes(tileDown);

        const verticalValid = tileUp === TileTypes.WALL && tileDown === TileTypes.WALL && terrain.includes(tileLeft) && terrain.includes(tileRight);

        return horizontalValid || verticalValid;
    }

    private areTerrainsAccessible(board: BoardCell[][]): boolean {
        const rows = board.length;
        const cols = board[0].length;
        const validTerrains = new Set([TileTypes.ICE, TileTypes.WATER, TileTypes.DEFAULT, TileTypes.DOOR, TileTypes.OPENED_DOOR]);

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
                    validTerrains.has(board[newX][newY].tile) &&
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
                const itemName = board[i][j].item.name;
                const tileName = board[i][j].tile;
                if (itemName.includes(ItemTypes.STARTING_POINT)) {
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

        const visited = new Set<string>();
        dfs(startX, startY, visited);

        for (const tile of terrainSet) {
            if (!visited.has(tile)) {
                return false;
            }
        }

        return true;
    }

    private calculateTerrainPercentage(board: BoardCell[][]): number {
        const oneHundred = 100;
        const terrain = [TileTypes.ICE, TileTypes.WATER, TileTypes.DEFAULT, TileTypes.DOOR, TileTypes.OPENED_DOOR];
        const totalTiles = board.length * board[0].length;
        const terrainTiles = board.flat().filter((tile) => terrain.includes(tile.tile)).length;
        return (terrainTiles / totalTiles) * oneHundred;
    }

    private allStartingPointsPlaced(game: CreateGameDto): boolean {
        const requiredStartingPoints = gridSizeItems.get(game.gridSize.toString());
        const actualStartingPoints = game.board.flat().filter((tile) => tile.item.name.includes(ItemTypes.STARTING_POINT)).length;
        return actualStartingPoints === requiredStartingPoints;
    }

    private correctNumberOfItemsPlaced(game: CreateGameDto): boolean {
        const requiredItems = gridSizeItems.get(game.gridSize.toString());

        const actualItems = game.board
            .flat()
            .filter(
                (tile) =>
                    tile.item.name &&
                    tile.item.name !== '' &&
                    !tile.item.name.includes(ItemTypes.STARTING_POINT) &&
                    !tile.item.name.includes(ItemTypes.FLAG),
            ).length;

        return actualItems === requiredItems;
    }

    private isFlagPlaced(board: BoardCell[][]): boolean {
        return board.flat().some((tile) => tile.item.name.includes(ItemTypes.FLAG));
    }

    private validateItems(board: BoardCell[][]): boolean {
        for (const row of board) {
            for (const cell of row) {
                if (cell.tile === TileTypes.WALL && cell.item.name) {
                    return false;
                }
            }
        }
        return true;
    }
}
