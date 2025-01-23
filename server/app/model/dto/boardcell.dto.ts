import { ItemDto } from '@app/model/dto/item.dto';
import { TileDto } from '@app/model/dto/tile.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';

export class BoardCellDto {
    @ApiProperty({ type: () => TileDto, nullable: true })
    @IsOptional()
    @ValidateNested()
    @Type(() => TileDto)
    tile?: TileDto;

    @ApiProperty({ type: () => ItemDto, nullable: true })
    @IsOptional()
    @ValidateNested()
    @Type(() => ItemDto)
    item?: ItemDto;
}
