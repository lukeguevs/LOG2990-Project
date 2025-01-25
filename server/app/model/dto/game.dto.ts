import { BoardCellDto } from '@app/model/dto/boardcell.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

export class GameDto {
    @ApiProperty()
    @IsString()
    name: string;

    @ApiProperty()
    @IsString()
    description: string;

    @ApiProperty()
    @IsString()
    gameMode: string;

    @ApiProperty()
    @IsOptional()
    @IsBoolean()
    isHidden?: boolean;

    @ApiProperty()
    @IsString()
    gridSize: string;

    @ApiProperty()
    @IsString()
    imagePayload: string;

    @ApiProperty()
    @IsString()
    lastModified?: string

    @ApiProperty({ type: () => [[BoardCellDto]] })
    @IsArray()
    @Type(() => BoardCellDto)
    board: BoardCellDto[][];
}
