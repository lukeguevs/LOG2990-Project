import { ItemDto } from '@app/model/dto/item.dto';
import { TileDto } from '@app/model/dto/tile.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional } from 'class-validator';

export class BoardCellDto {
    @ApiProperty({ type: () => TileDto, nullable: true })
    @IsOptional()
    @Type(() => TileDto)
    tile?: TileDto;

    @ApiProperty({ type: () => ItemDto, nullable: true })
    @IsOptional()
    @Type(() => ItemDto)
    item?: ItemDto;
}
