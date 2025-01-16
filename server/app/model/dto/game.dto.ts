import { BoardCellDto } from '@app/model/dto/boardcell.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsString, ValidateNested } from 'class-validator';

export class GameDto {
    @ApiProperty()
    @IsString()
    name: string;

    @ApiProperty()
    @IsString()
    description: string;

    @ApiProperty()
    @IsString()
    gridSize: string;

    @ApiProperty({ type: () => [[BoardCellDto]] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => BoardCellDto)
    board: BoardCellDto[][];
}
